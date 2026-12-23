const ADMIN_HTML = __ADMIN_HTML__;
const WINS = 7, SIZE = 16;
const NEXT = { r16: "qf", qf: "sf", sf: "final" };
const CNT = { r16: 8, qf: 4, sf: 2, final: 1 };
const HDR = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" };
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET", "Access-Control-Max-Age": "86400" };

function json(o, s = 200, extra = {}) {
  return new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...HDR, ...extra } });
}
function blankMatches() {
  const m = {};
  for (const r in CNT) m[r] = Array.from({ length: CNT[r] }, () => ({ sa: null, sb: null, status: "upcoming" }));
  return m;
}
function fresh() { return { players: [], matches: blankMatches(), drawn: false, drawAt: null, regOpen: true }; }
async function sha(s) { return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))); }
async function safeEq(a, b) {
  const x = await sha(a), y = await sha(b); let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}
function rnd(n) { // unbiased random int in [0,n)
  const lim = Math.floor(4294967296 / n) * n, b = new Uint32Array(1);
  do { crypto.getRandomValues(b); } while (b[0] >= lim);
  return b[0] % n;
}

export class Tournament {
  constructor(state, env) { this.st = state; this.env = env; }
  async load() { return (await this.st.storage.get("s")) || fresh(); }
  async save(s) { await this.st.storage.put("s", s); }

  parts(s, r, k) {
    if (r === "r16") return [2 * k < s.players.length && s.drawn ? 2 * k : null, 2 * k + 1 < s.players.length && s.drawn ? 2 * k + 1 : null];
    const from = { qf: "r16", sf: "qf", final: "sf" }[r];
    return [this.win(s, from, 2 * k), this.win(s, from, 2 * k + 1)];
  }
  win(s, r, k) {
    const m = s.matches[r][k];
    if (m.status !== "done" || m.sa === m.sb) return null;
    const p = this.parts(s, r, k);
    return m.sa > m.sb ? p[0] : p[1];
  }
  clearDown(s, r, k) {
    const n = NEXT[r]; if (!n) return;
    const nk = k >> 1;
    s.matches[n][nk] = { sa: null, sb: null, status: "upcoming" };
    this.clearDown(s, n, nk);
  }
  view(s, base) {
    const players = [];
    for (let i = 0; i < SIZE; i++) {
      const p = s.players[i];
      players.push(p ? { id: p.id, name: p.name, photo: p.pv ? base + "/photo/" + p.id + "?v=" + p.pv : "" } : { id: "", name: "", photo: "" });
    }
    const fin = s.matches.final[0];
    let status;
    if (fin.status === "done") status = { fa: "مسابقات به پایان رسید", en: "Tournament finished" };
    else if (s.drawn) status = { fa: "قرعه‌کشی انجام شد، مسابقات در جریان است", en: "Draw done, tournament in progress" };
    else if (s.regOpen) status = { fa: "ثبت‌نام باز است", en: "Registration open" };
    else status = { fa: "ثبت‌نام بسته شد، منتظر قرعه‌کشی", en: "Registration closed, awaiting draw" };
    return { players, matches: s.matches, drawn: s.drawn, drawAt: s.drawAt, regOpen: s.regOpen, status, winsToTake: WINS };
  }

  async fetch(req) {
    const url = new URL(req.url), base = url.origin;
    const path = url.pathname;
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    if (req.method === "GET" && path === "/api/state") {
      return json(this.view(await this.load(), base), 200, { ...CORS, "Cache-Control": "public, max-age=2" });
    }
    if (req.method === "GET" && path.startsWith("/photo/")) {
      const id = path.slice(7);
      if (!/^[a-z0-9]{6,20}$/.test(id)) return new Response("not found", { status: 404 });
      const b = await this.st.storage.get("ph:" + id);
      if (!b) return new Response("not found", { status: 404 });
      return new Response(b, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable", ...HDR, ...CORS } });
    }
    if (req.method !== "POST") return new Response("not found", { status: 404 });

    // ---- authenticated area ----
    const ip = req.headers.get("cf-connecting-ip") || "x", now = Date.now();
    const fk = "f:" + ip;
    let f = (await this.st.storage.get(fk)) || { n: 0, t: now };
    if (now - f.t > 900000) f = { n: 0, t: now };
    if (f.n >= 8) return json({ error: "تلاش‌های زیاد. ۱۵ دقیقه بعد دوباره امتحان کنید." }, 429);
    const pin = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const ok = pin.length > 0 && pin.length < 200 && await safeEq(pin, this.env.ADMIN_PIN || "\u0000none");
    if (!ok) { f.n++; await this.st.storage.put(fk, f); return json({ error: "رمز اشتباه است" }, 401); }
    if (f.n) await this.st.storage.delete(fk);

    const s = await this.load();

    if (path === "/api/photo") {
      const id = url.searchParams.get("id") || "";
      const p = s.players.find(x => x.id === id);
      if (!p) return json({ error: "بازیکن پیدا نشد" }, 404);
      const buf = await req.arrayBuffer();
      const u = new Uint8Array(buf);
      if (u.length < 100 || u.length > 150000 || u[0] !== 0xFF || u[1] !== 0xD8) return json({ error: "عکس نامعتبر یا بزرگ است" }, 400);
      await this.st.storage.put("ph:" + id, buf);
      p.pv = Date.now().toString(36);
      await this.save(s);
      return json(this.view(s, base));
    }
    if (path !== "/api/admin") return new Response("not found", { status: 404 });

    let b;
    try { b = await req.json(); } catch { return json({ error: "bad json" }, 400); }
    const bad = (m) => json({ error: m }, 400);
    const cleanName = (v) => String(v == null ? "" : v).replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 40);

    switch (b.action) {
      case "login": case "get": break;
      case "add": {
        if (s.drawn) return bad("بعد از قرعه‌کشی نمی‌شود بازیکن اضافه کرد");
        if (s.players.length >= SIZE) return bad("ظرفیت پر است");
        const name = cleanName(b.name); if (!name) return bad("نام را بنویسید");
        const id = Array.from(crypto.getRandomValues(new Uint8Array(6)), x => (x % 36).toString(36)).join("");
        s.players.push({ id, name, pv: "" });
        break;
      }
      case "rename": {
        const p = s.players.find(x => x.id === b.id); const name = cleanName(b.name);
        if (!p || !name) return bad("نامعتبر");
        p.name = name; break;
      }
      case "remove": {
        if (s.drawn) return bad("بعد از قرعه‌کشی حذف ممکن نیست");
        const i = s.players.findIndex(x => x.id === b.id); if (i < 0) return bad("نامعتبر");
        await this.st.storage.delete("ph:" + s.players[i].id);
        s.players.splice(i, 1); break;
      }
      case "reg": s.regOpen = !!b.open; break;
      case "draw": {
        if (s.drawn) return bad("قرعه‌کشی قبلاً انجام شده");
        if (s.players.length !== SIZE) return bad("باید دقیقاً ۱۶ بازیکن ثبت شده باشد");
        const a = s.players.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
        s.players = a; s.matches = blankMatches(); s.drawn = true; s.regOpen = false; s.drawAt = new Date().toISOString();
        break;
      }
      case "undraw": {
        s.drawn = false; s.drawAt = null; s.matches = blankMatches(); s.regOpen = false; break;
      }
      case "live": {
        const m = s.matches[b.r] && s.matches[b.r][b.k]; if (!m || !s.drawn) return bad("نامعتبر");
        const p = this.parts(s, b.r, b.k); if (p[0] == null || p[1] == null) return bad("بازیکنان این بازی هنوز مشخص نیستند");
        if (m.status === "upcoming") { m.sa = 0; m.sb = 0; m.status = "live"; }
        break;
      }
      case "score": {
        const m = s.matches[b.r] && s.matches[b.r][b.k]; if (!m || !s.drawn) return bad("نامعتبر");
        if (b.side !== "a" && b.side !== "b") return bad("نامعتبر");
        const d = b.delta === 1 ? 1 : b.delta === -1 ? -1 : 0; if (!d) return bad("نامعتبر");
        const p = this.parts(s, b.r, b.k); if (p[0] == null || p[1] == null) return bad("بازیکنان این بازی هنوز مشخص نیستند");
        const before = this.win(s, b.r, b.k);
        let sa = m.sa || 0, sb = m.sb || 0;
        if (b.side === "a") sa += d; else sb += d;
        if (sa < 0 || sb < 0) return bad("امتیاز کمتر از صفر نمی‌شود");
        if (sa > WINS || sb > WINS || (sa === WINS && sb === WINS)) return bad("برنده‌ی این بازی مشخص شده است");
        m.sa = sa; m.sb = sb;
        m.status = (sa === WINS || sb === WINS) ? "done" : (sa + sb > 0 || m.status === "live") ? "live" : "upcoming";
        if (before !== this.win(s, b.r, b.k)) this.clearDown(s, b.r, b.k);
        break;
      }
      case "resetMatch": {
        const m = s.matches[b.r] && s.matches[b.r][b.k]; if (!m) return bad("نامعتبر");
        s.matches[b.r][b.k] = { sa: null, sb: null, status: "upcoming" }; this.clearDown(s, b.r, b.k); break;
      }
      case "wipe": { // full reset
        for (const p of s.players) await this.st.storage.delete("ph:" + p.id);
        await this.save(fresh()); return json(this.view(fresh(), base));
      }
      default: return bad("عملیات نامعتبر");
    }
    await this.save(s);
    return json(this.view(s, base));
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/admin" || url.pathname === "/admin/") {
      return new Response(ADMIN_HTML, { headers: {
        "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline' https://cdn.jsdelivr.net; script-src 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src https://cdn.jsdelivr.net data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
        ...HDR } });
    }
    if (url.pathname === "/") return new Response("Doran tournament API", { headers: { "Content-Type": "text/plain" } });
    if (url.pathname === "/api/state" || url.pathname === "/api/admin" || url.pathname === "/api/photo" || url.pathname.startsWith("/photo/") || req.method === "OPTIONS") {
      return env.T.get(env.T.idFromName("main")).fetch(req);
    }
    return new Response("not found", { status: 404 });
  }
};
