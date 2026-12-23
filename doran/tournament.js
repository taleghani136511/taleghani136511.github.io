/* Doran backgammon tournament: home scoreboard + full-screen bracket. Live data from the tournament API. */
(function(){
"use strict";
var API="https://coffee-doran-api.taleghani136511.workers.dev",NS="http://www.w3.org/2000/svg";
var CFG={title:{fa:"مسابقات تخته نرد دوران",en:"Doran Backgammon Tournament"},lede:{fa:"۱۶ بازیکن، جدول حذفی، یک قهرمان.",en:"16 players, a knockout bracket, one champion."},fee:1000000,size:16,wins:7,contact:{name:{fa:"حمید عرب‌خانی",en:"Hamid Arabkhani"},phone:"09127661104"}};
var TROP='<path d="M14 8h20v10a10 10 0 0 1-20 0z"/><path d="M14 12H7a6 6 0 0 0 7 8M34 12h7a6 6 0 0 1-7 8"/><path d="M24 28v7M19 35h10M16 41h16"/>';
var TRO='<svg class="tro" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+TROP+'</svg>';
var DOCK='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8 20h8M10 17h4"/></svg>';
var BACK='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
var TX={
 fa:{open:"مسابقات",back:"بازگشت",tour:"مسابقات",fee:"ورودی",cap:"ظرفیت",kind:"نوع مسابقه",ko:"حذفی",wins:"برد هر بازی",hands:"دست",toman:"تومان",person:"نفر",
  registered:"ثبت‌نام‌شده",of:"از",seats:"جای خالی",bracket:"جدول مسابقات",players:"بازیکنان ثبت‌نام‌شده",
  nodraw:"جایگاه بازیکنان بعد از قرعه‌کشی در جدول مشخص می‌شود. قرعه‌کشی خودکار و کاملاً تصادفی است.",
  legend:"از بیرون به مرکز: دور اول، یک‌چهارم نهایی، نیمه‌نهایی، فینال",
  r16:"دور اول",qf:"یک‌چهارم",sf:"نیمه‌نهایی",final:"فینال",
  up:"در انتظار",live:"در حال بازی",done:"پایان",seat:"جای خالی",champ:"قهرمان",
  liveT:"زنده",doneT:"آخرین نتایج",nextT:"بازی‌های بعدی",full:"جدول کامل",resT:"نتایج و بازی‌ها",none:"هنوز بازی‌ای شروع نشده است.",
  join:"ثبت‌نام",rulesT:"قوانین بازی",termsT:"شرایط ثبت‌نام",regT:"طریقه‌ی ثبت‌نام",regP:"برای ثبت‌نام با شماره‌ی زیر تماس بگیرید:",call:"تماس با",
  rule1:"مسابقه حذفی است؛ بازنده‌ی هر بازی از مسابقه کنار می‌رود و برنده به دور بعد می‌رود.",
  rule2:function(n){return "در هر بازی، هر بازیکنی که زودتر "+n+" دست ببرد برنده‌ی آن بازی است."},
  rule3:"جدول ۱۶ نفره است: دور اول (۸ بازی)، یک‌چهارم نهایی (۴ بازی)، نیمه‌نهایی (۲ بازی) و فینال.",
  rule4:"قرعه‌کشی به‌صورت خودکار و تصادفی انجام می‌شود.",
  term1:function(f){return "ورودی هر بازیکن "+f+" است."},
  term2:function(s){return "ظرفیت مسابقه "+s+" نفر است."},
  term3:"ثبت‌نام فقط از طریق تماس با آقای حمید عرب‌خانی انجام می‌شود.",
  regCount:function(a,b){return a+" از "+b+" نفر ثبت‌نام کرده‌اند"}},
 en:{open:"Tournament",back:"Back",tour:"Tournament",fee:"Entry fee",cap:"Players",kind:"Format",ko:"Knockout",wins:"Win a match at",hands:"hands",toman:"toman",person:"players",
  registered:"registered",of:"of",seats:"seats left",bracket:"Bracket",players:"Registered players",
  nodraw:"Seats are set after the draw. The draw is automatic and fully random.",
  legend:"From the outside to the centre: Round of 16, quarter-finals, semi-finals, final",
  r16:"Round of 16",qf:"Quarter-final",sf:"Semi-final",final:"Final",
  up:"Upcoming",live:"Live",done:"Finished",seat:"Open seat",champ:"Champion",
  liveT:"Live",doneT:"Latest results",nextT:"Up next",full:"Full bracket",resT:"Results and fixtures",none:"No match has started yet.",
  join:"Register",rulesT:"Game rules",termsT:"Entry conditions",regT:"How to register",regP:"To register, call this number:",call:"Call",
  rule1:"Single knockout: the loser of each match is out and the winner moves on.",
  rule2:function(n){return "In every match, the first player to win "+n+" hands wins the match."},
  rule3:"16-player bracket: Round of 16 (8 matches), quarter-finals (4), semi-finals (2) and the final.",
  rule4:"The draw is automatic and random.",
  term1:function(f){return "The entry fee is "+f+" per player."},
  term2:function(s){return "The tournament is limited to "+s+" players."},
  term3:"Registration is only by phone, through Mr. Hamid Arabkhani.",
  regCount:function(a,b){return a+" of "+b+" players registered"}}
};
var RN=["r16","qf","sf","final"];
var S=null,lang="fa",page=null,home=null,LAST="",uid=0;
function L(){return document.documentElement.lang==="en"?"en":"fa"}
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function sv(t,a,c){var n=document.createElementNS(NS,t);if(a)for(var k in a)n.setAttribute(k,a[k]);if(c)n.setAttribute("class",c);return n}
function pick(o){if(!o)return"";return(lang==="en"&&o.en)?o.en:(o.fa||"")}
function nf(v){return new Intl.NumberFormat(lang==="fa"?"fa-IR":"en-US").format(v)}
function num(v){return typeof v==="number"&&isFinite(v)}
function okPhoto(p){return typeof p==="string"&&p.indexOf(API+"/photo/")===0&&/^[A-Za-z0-9_\-\/.:?=]+$/.test(p)}
function pname(i){var p=i!=null&&S.players[i];return p&&typeof p.name==="string"?p.name.trim():""}
function first(n){var w=n.split(/\s+/)[0]||"";return w.length>9?w.slice(0,8)+"…":w}
function ini(n){var p=n.split(/\s+/).filter(Boolean),a=(p[0]||"").charAt(0),b=p[1]?p[1].charAt(0):"";return b?a+"\u200c"+b:a}
function mt(r,k){var a=S.matches&&S.matches[r];return(a&&a[k])||{status:"upcoming"}}
function parts(r,k){
 if(r==="r16")return S.drawn?[2*k,2*k+1]:[null,null];
 var f={qf:"r16",sf:"qf",final:"sf"}[r];return[win(f,2*k),win(f,2*k+1)];
}
function win(r,k){
 var m=mt(r,k);if(m.status!=="done"||!num(m.sa)||!num(m.sb)||m.sa===m.sb)return null;
 var p=parts(r,k);return m.sa>m.sb?p[0]:p[1];
}
function tr(){return TX[lang]}
/* ---------- backgammon board illustration ---------- */
function board(){
 var s=sv("svg",{viewBox:"0 0 320 124","aria-hidden":"true"},"board"),i,w=300/12-0.1;
 s.appendChild(sv("rect",{x:2,y:2,width:316,height:120,rx:12,fill:"#3a2314",stroke:"#c9a15a","stroke-width":2}));
 s.appendChild(sv("rect",{x:10,y:10,width:300,height:104,rx:6,fill:"#1d130c"}));
 function tri(x,top,col){var y=top?10:114,h=top?46:-46;s.appendChild(sv("polygon",{points:x+","+y+" "+(x+w)+","+y+" "+(x+w/2)+","+(y+h),fill:col}))}
 for(var h=0;h<2;h++)for(i=0;i<6;i++){var x=(h?166:12)+i*23.6;tri(x,true,i%2?"#c9a15a":"#8a4a26");tri(x,false,i%2?"#8a4a26":"#c9a15a")}
 s.appendChild(sv("rect",{x:154,y:10,width:12,height:104,fill:"#3a2314"}));
 function stack(h,i,top,n,light){var cx=(h?166:12)+i*23.6+w/2;for(var k=0;k<n;k++){var cy=top?19.5+k*18:104.5-k*18;
  s.appendChild(sv("circle",{cx:cx,cy:cy,r:9,fill:light?"#f1e7d8":"#2a1a10",stroke:light?"#b9a68e":"#c9a15a","stroke-width":1.2}))}}
 stack(0,0,true,5,false);stack(0,0,false,3,true);stack(1,5,true,5,true);stack(1,5,false,2,false);stack(0,4,true,3,true);stack(1,1,false,3,false);
 function die(x,y,pips){s.appendChild(sv("rect",{x:x,y:y,width:22,height:22,rx:5,fill:"#f1e7d8",stroke:"#b9a68e"}));
  pips.forEach(function(p){s.appendChild(sv("circle",{cx:x+p[0]*5.5,cy:y+p[1]*5.5,r:2,fill:"#2a1a10"}))})}
 die(214,48,[[1,1],[2,2],[3,3]]);die(244,54,[[1,1],[3,1],[2,2],[1,3],[3,3]]);
 return s;
}
/* ---------- avatar / rows ---------- */
function avatar(pi,cls){
 var nm=pname(pi),a=el("span","av"+(cls?" "+cls:""));
 if(!nm){a.textContent="؟";a.className+=" e";return a}
 a.textContent=ini(nm);var ph=S.players[pi].photo;
 if(okPhoto(ph)){var im=new Image();im.alt="";im.decoding="async";im.onload=function(){a.textContent="";a.appendChild(im)};im.src=ph}
 return a;
}
function rowOf(x,compact){
 var t=tr(),m=x.m,st=m.status==="live"?"live":(m.status==="done"?"done":"up");
 var d=el("div","res "+st);
 var wi=win(x.r,x.k);
 function side(pi,cls){
  var s=el("span","rp"+(cls?" "+cls:""));s.appendChild(avatar(pi));s.appendChild(el("span","rn",pname(pi)?first(pname(pi)):t.seat));return s;
 }
 d.appendChild(side(x.a,wi!=null&&wi===x.a?"w":(st==="done"&&wi!=null?"l":"")));
 var c=el("span","rs");
 c.appendChild(el("b",null,(st!=="up"&&num(m.sa)&&num(m.sb))?nf(m.sa)+" – "+nf(m.sb):"–"));
 c.appendChild(el("small",null,st==="live"?t.live:t[x.r]));
 d.appendChild(c);
 d.appendChild(side(x.b,wi!=null&&wi===x.b?"w":(st==="done"&&wi!=null?"l":"")));
 return d;
}
function list(){
 var all=[];
 RN.forEach(function(r,ri){S.matches[r].forEach(function(m,k){var p=parts(r,k);all.push({r:r,k:k,m:m,a:p[0],b:p[1],ri:ri})})});
 var known=function(x){return x.a!=null&&x.b!=null};
 return{
  live:all.filter(function(x){return x.m.status==="live"&&known(x)}),
  done:all.filter(function(x){return x.m.status==="done"&&known(x)}).sort(function(p,q){return(q.m.t||0)-(p.m.t||0)||q.ri-p.ri||q.k-p.k}),
  next:all.filter(function(x){return x.m.status==="upcoming"&&known(x)}).sort(function(p,q){return p.ri-q.ri||p.k-q.k})
 };
}
function results(host,maxDone,maxNext){
 var t=tr(),g=list(),any=false;
 function grp(title,arr,cls){if(!arr.length)return;any=true;var s=el("div","rg "+cls);s.appendChild(el("h4",null,title));arr.forEach(function(x){s.appendChild(rowOf(x))});host.appendChild(s)}
 grp(t.liveT,g.live,"lv");grp(t.doneT,g.done.slice(0,maxDone),"dn");grp(t.nextT,g.next.slice(0,maxNext),"nx");
 if(!any)host.appendChild(el("p","tour-note",t.none));
}
function champ(){var f=win("final",0);return f}
/* ---------- bracket (one SVG, always fits the screen) ---------- */
function bracket(){
 var W=360,P=74,X0=22.5,CW=45,H=664,t=tr(),i,j;
 var svg=sv("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":t.bracket},"br-svg");
 var pts=sv("g",null,"pts");
 for(i=0;i<16;i++){var x=i*22.5,c=i%2?"a":"b";
  pts.appendChild(sv("polygon",{points:x+",0 "+(x+22.5)+",0 "+(x+11.25)+",70"},c));
  pts.appendChild(sv("polygon",{points:x+","+H+" "+(x+22.5)+","+H+" "+(x+11.25)+","+(H-70)},c))}
 svg.appendChild(pts);
 var lines=sv("g"),cells=sv("g"),pills=sv("g");
 svg.appendChild(lines);
 function pill(x,y,m,r,known){
  var st=m.status==="live"?"lv":(m.status==="done"?"dn":"");
  var g=sv("g",null,"pill "+st);var txt=(m.status!=="upcoming"&&num(m.sa)&&num(m.sb))?nf(m.sa)+"–"+nf(m.sb):(r==="final"?t.final:"–");
  var w=r==="final"&&m.status==="upcoming"?50:36;
  g.appendChild(sv("rect",{x:x-w/2,y:y-8,width:w,height:16,rx:8}));
  var tx=sv("text",{x:x,y:y+3.6,"text-anchor":"middle"},(m.status!=="upcoming"&&num(m.sa)&&num(m.sb))?"sc":"");tx.textContent=txt;g.appendChild(tx);pills.appendChild(g);
 }
 function cell(x,y,pi,cls,s){
  var nm=pname(pi),g=sv("g",null,"cell "+cls+(nm?"":" empty")),id="cp"+(uid++);
  var cp=sv("clipPath",{id:id});cp.appendChild(sv("circle",{cx:x,cy:y,r:16}));g.appendChild(cp);
  g.appendChild(sv("circle",{cx:x,cy:y,r:17},"ring"));
  var tx=sv("text",{x:x,y:y+4.5,"text-anchor":"middle"},"in");tx.textContent=nm?ini(nm):"؟";g.appendChild(tx);
  if(nm&&okPhoto(S.players[pi].photo)){
   var im=sv("image",{x:x-16,y:y-16,width:32,height:32,preserveAspectRatio:"xMidYMid slice","clip-path":"url(#"+id+")"});
   im.setAttribute("href",S.players[pi].photo);im.addEventListener("error",function(){im.remove()});g.appendChild(im);
  }
  if(nm){var n=sv("text",{x:x,y:s>0?y+29:y-23,"text-anchor":"middle"},"nm");n.textContent=first(nm);g.appendChild(n)}
  cells.appendChild(g);
 }
 [{s:1,y0:34,h:0},{s:-1,y0:618,h:1}].forEach(function(hf){
  var s=hf.s,h=hf.h,xs=[[],[],[],[]],base=[4*h,2*h,h,0],cnt=[8,4,2,1];
  for(i=0;i<8;i++)xs[0][i]=X0+i*CW;
  for(j=0;j<4;j++)xs[1][j]=(xs[0][2*j]+xs[0][2*j+1])/2;
  for(j=0;j<2;j++)xs[2][j]=(xs[1][2*j]+xs[1][2*j+1])/2;
  xs[3][0]=(xs[2][0]+xs[2][1])/2;
  function yy(Lv){return hf.y0+s*Lv*P}
  function part(Lv,k){if(Lv===0)return S.drawn?8*h+k:null;return win(RN[Lv-1],base[Lv-1]+k)}
  for(var Lv=0;Lv<4;Lv++){
   for(var k=0;k<cnt[Lv];k++){
    var mk=base[Lv]+(Lv===3?0:(k>>1)),m=mt(RN[Lv],mk),pi=part(Lv,k),w=win(RN[Lv],mk),cls="";
    if(m.status==="live"&&pi!=null)cls="lv";else if(m.status==="done"&&pi!=null&&w!=null)cls=w===pi?"w":"l";
    cell(xs[Lv][k],yy(Lv),pi,cls,s);
   }
   if(Lv<3)for(k=0;k<cnt[Lv]/2;k++){
    var mm=mt(RN[Lv],base[Lv]+k),ia=part(Lv,2*k),ib=part(Lv,2*k+1),ww=win(RN[Lv],base[Lv]+k);
    var xa=xs[Lv][2*k],xb=xs[Lv][2*k+1],xm=xs[Lv+1][k],yc=yy(Lv),yj=yc+s*43,yp=yy(Lv+1);
    [[xa,ia],[xb,ib]].forEach(function(q){lines.appendChild(sv("path",{d:"M"+q[0]+" "+(yc+s*34)+"V"+yj+"H"+xm},"ln"+(ww!=null&&ww===q[1]?" on":"")))});
    lines.appendChild(sv("path",{d:"M"+xm+" "+yj+"V"+(yp-s*19)},"ln"+(ww!=null?" on":"")));
    pill(xm,yj,mm,RN[Lv],ia!=null&&ib!=null);
   }
  }
 });
 /* final */
 lines.appendChild(sv("path",{d:"M180 289V363"},"ln dash"+(win("final",0)!=null?" on":"")));
 var fm=mt("final",0),cg=sv("g",{transform:"translate(162 292) scale(.75)"},"trophy"+(win("final",0)!=null?" on":""));
 cg.innerHTML=TROP;
 var bgc=sv("circle",{cx:180,cy:310,r:23},"tbg");svg.appendChild(bgc);svg.appendChild(cg);
 var fp=parts("final",0);pill(180,347,fm,"final",fp[0]!=null&&fp[1]!=null);
 svg.appendChild(cells);svg.appendChild(pills);
 return svg;
}
/* ---------- full page ---------- */
function build(){
 var t=tr(),size=CFG.size,wins=CFG.wins;uid=0;
 page.textContent="";
 var inn=el("div","tour-in");page.appendChild(inn);
 var bar=el("div","tour-bar"),bk=el("button","round");bk.type="button";bk.setAttribute("aria-label",t.back);bk.innerHTML=BACK;bk.onclick=close;
 bar.appendChild(bk);bar.appendChild(el("b",null,t.tour));inn.appendChild(bar);
 var h=el("div","tour-hero");h.appendChild(board());
 h.appendChild(el("h2",null,pick(CFG.title)));h.appendChild(el("p",null,pick(CFG.lede)));
 if(S.status)h.appendChild(el("span","tour-chip",pick(S.status)));
 inn.appendChild(h);
 var f=el("div","tour-facts");
 function fact(v,l){var d=el("div","tour-fact");d.appendChild(el("b",null,v));d.appendChild(el("span",null,l));f.appendChild(d)}
 var feeTxt=nf(CFG.fee)+" "+t.toman;
 fact(feeTxt,t.fee);fact(nf(size)+" "+t.person,t.cap);fact(t.ko,t.kind);fact(nf(wins)+" "+t.hands,t.wins);
 inn.appendChild(f);
 var reg=0,i;for(i=0;i<size;i++)if(pname(i))reg++;
 var cw=champ();
 if(cw!=null){
  var cb=el("div","tour-champ");var cs=el("span");cs.innerHTML=TRO;cb.appendChild(cs.firstChild);
  var cc=el("div");cc.appendChild(el("small",null,t.champ));cc.appendChild(el("b",null,pname(cw)));cb.appendChild(cc);cb.appendChild(avatar(cw,"big"));inn.appendChild(cb);
 }
 if(!S.drawn){
  var cp=el("div","tour-cap");cp.appendChild(el("span",null,nf(reg)+" "+t.of+" "+nf(size)+" "+t.registered));cp.appendChild(el("span",null,nf(size-reg)+" "+t.seats));
  var bw=el("div","tour-barwrap"),bi=el("i");bi.style.width=Math.round(reg/size*100)+"%";bw.appendChild(bi);inn.appendChild(cp);inn.appendChild(bw);
  var ps=el("section","tour-sec");ps.appendChild(el("h3",null,t.players));var gr=el("div","pgrid");
  for(i=0;i<size;i++){var q=el("div","pg"+(pname(i)?"":" e"));q.appendChild(avatar(i));q.appendChild(el("span",null,pname(i)?first(pname(i)):t.seat));gr.appendChild(q)}
  ps.appendChild(gr);inn.appendChild(ps);
 }
 var sec=el("section","tour-sec");sec.appendChild(el("h3",null,t.bracket));
 if(!S.drawn)sec.appendChild(el("p","tour-note",t.nodraw));
 var wrap=el("div","br-wrap");wrap.appendChild(bracket());sec.appendChild(wrap);
 sec.appendChild(el("p","tour-note",t.legend));
 var lg=el("div","tour-legend");
 [["#a8957d",t.up],["#e0584a",t.live],["#c9a15a",t.done]].forEach(function(x){var s2=el("span");var d=el("i");d.style.background=x[0];s2.appendChild(d);s2.appendChild(document.createTextNode(x[1]));lg.appendChild(s2)});
 sec.appendChild(lg);inn.appendChild(sec);
 if(S.drawn){var rs=el("section","tour-sec");rs.appendChild(el("h3",null,t.resT));results(rs,6,4);inn.appendChild(rs)}
 var r1=el("section","tour-sec");r1.appendChild(el("h3",null,t.rulesT));
 var ul=el("ul","tour-list");[t.rule1,t.rule2(nf(wins)),t.rule3,t.rule4].forEach(function(x){ul.appendChild(el("li",null,x))});r1.appendChild(ul);inn.appendChild(r1);
 var r2=el("section","tour-sec");r2.appendChild(el("h3",null,t.termsT));
 var u2=el("ul","tour-list");[t.term1(feeTxt),t.term2(nf(size)),t.term3].forEach(function(x){u2.appendChild(el("li",null,x))});r2.appendChild(u2);inn.appendChild(r2);
 var r3=el("section","tour-sec");r3.appendChild(el("h3",null,t.regT));
 var fr=el("div","frame"),fi=el("div","frame-in tour-reg");fr.appendChild(fi);
 var c=CFG.contact,ph=String(c.phone).replace(/[^\d+]/g,"");
 fi.appendChild(el("p",null,t.regP));fi.appendChild(el("div","who2",pick(c.name)));fi.appendChild(el("span","ph2",ph));
 var a=el("a","btn",t.call+" "+pick(c.name));a.href="tel:"+ph;fi.appendChild(a);
 r3.appendChild(fr);inn.appendChild(r3);
}
/* ---------- home scoreboard ---------- */
function buildHome(){
 var t=tr();home.textContent="";
 var hd=el("div","tc-h"),bd=el("div","tc-board");bd.appendChild(board());hd.appendChild(bd);
 var tt=el("div","tc-t");tt.appendChild(el("b",null,pick(CFG.title)));tt.appendChild(el("small",null,S.status?pick(S.status):""));hd.appendChild(tt);
 var ob=el("button","tc-open",t.full);ob.type="button";ob.onclick=open;hd.appendChild(ob);home.appendChild(hd);
 var body=el("div","tc-b");home.appendChild(body);
 var cw=champ();
 if(cw!=null){
  var cb=el("div","tc-champ");var cs=el("span");cs.innerHTML=TRO;cb.appendChild(cs.firstChild);
  var cc=el("div");cc.appendChild(el("small",null,t.champ));cc.appendChild(el("b",null,pname(cw)));cb.appendChild(cc);cb.appendChild(avatar(cw,"big"));body.appendChild(cb);
 }
 if(!S.drawn){
  var reg=0,i;for(i=0;i<CFG.size;i++)if(pname(i))reg++;
  body.appendChild(el("p","tc-info",t.regCount(nf(reg),nf(CFG.size))+" · "+nf(CFG.fee)+" "+t.toman));
  var bw=el("div","tour-barwrap"),bi=el("i");bi.style.width=Math.round(reg/CFG.size*100)+"%";bw.appendChild(bi);body.appendChild(bw);
  var j=el("a","btn tc-join",t.join+" · "+pick(CFG.contact.name));j.href="tel:"+String(CFG.contact.phone).replace(/[^\d+]/g,"");body.appendChild(j);
 }else results(body,3,2);
}
function open(){page.hidden=false;lang=L();build();page.scrollTop=0;refresh();var b=page.querySelector(".round");if(b)b.focus()}
function close(){page.hidden=true}
function renderAll(){lang=L();buildHome();if(!page.hidden){var y=page.scrollTop;build();page.scrollTop=y}}
function refresh(){
 return fetch(API+"/api/state",{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(st){
  if(!st||!st.players||!st.matches)return;var k=JSON.stringify(st);if(k===LAST)return;LAST=k;S=st;if(page)renderAll();return 1;
 }).catch(function(){});
}
function init(){
 lang=L();
 page=el("div","tour-page");page.id="tour";page.hidden=true;page.setAttribute("role","dialog");page.setAttribute("aria-modal","true");document.body.appendChild(page);
 var cu=document.getElementById("chips");
 home=el("section","tcard");home.id="tourHome";
 if(cu&&cu.parentNode)cu.parentNode.insertBefore(home,cu);
 var dock=document.querySelector(".dock"),map=document.getElementById("dMap");
 var b=el("button");b.id="dTour";b.type="button";b.innerHTML=DOCK;b.setAttribute("aria-label",tr().open);b.onclick=open;if(dock)dock.insertBefore(b,map||null);
 function chip(){var u=document.getElementById("chips");if(!u||u.querySelector(".chip-tour"))return;
  var li=el("li"),c=el("button","chip chip-tour");c.type="button";c.innerHTML=DOCK;c.appendChild(el("span",null,tr().open));c.onclick=open;li.appendChild(c);u.insertBefore(li,u.firstChild)}
 if(cu){chip();new MutationObserver(function(){lang=L();chip()}).observe(cu,{childList:true})}
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!page.hidden)close()});
 new MutationObserver(function(){b.setAttribute("aria-label",tr().open);renderAll()}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
 renderAll();
 setInterval(function(){if(!document.hidden)refresh()},12000);
}
(function start(){
 fetch(API+"/api/state",{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(st){
  if(!st||!st.players||!st.matches)throw 0;S=st;LAST=JSON.stringify(st);init();
 }).catch(function(){setTimeout(start,20000)});
})();
})();
