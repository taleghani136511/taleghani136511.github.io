/* Doran backgammon tournament. Static text lives in tournament.json; live players, draw and scores come from the API (admin page: API/admin). */
(function(){
  var API="https://coffee-doran-api.taleghani136511.workers.dev";
  var TRO='<svg class="tro" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 8h20v10a10 10 0 0 1-20 0z"/><path d="M14 12H7a6 6 0 0 0 7 8M34 12h7a6 6 0 0 1-7 8"/><path d="M24 28v7M19 35h10M16 41h16"/></svg>';
  var DOCK='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8 20h8M10 17h4"/></svg>';
  var BACK='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  var TX={
    fa:{open:"مسابقات",back:"بازگشت",tour:"مسابقات",fee:"ورودی",cap:"ظرفیت",kind:"نوع مسابقه",ko:"حذفی",wins:"برد هر بازی",hands:"دست",toman:"تومان",person:"نفر",
      registered:"ثبت‌نام‌شده",of:"از",seats:"جای خالی",bracket:"جدول مسابقات",swipe:"برای دیدن کل جدول، به چپ و راست بکشید.",
      r16:"دور اول",qf:"یک‌چهارم نهایی",sf:"نیمه‌نهایی",fin:"فینال",game:"بازی",
      up:"در انتظار",live:"در حال بازی",done:"پایان",seat:"جای خالی",tbd:"برنده‌ی بازی قبل",champ:"قهرمان",
      rulesT:"قوانین بازی",termsT:"شرایط ثبت‌نام",regT:"طریقه‌ی ثبت‌نام",regP:"برای ثبت‌نام با شماره‌ی زیر تماس بگیرید:",call:"تماس با",
      rule1:"مسابقه حذفی است؛ بازنده‌ی هر بازی از مسابقه کنار می‌رود و برنده به دور بعد می‌رود.",
      rule2:function(n){return "در هر بازی، هر بازیکنی که زودتر "+n+" دست ببرد برنده‌ی آن بازی است."},
      rule3:"جدول ۱۶ نفره است: دور اول (۸ بازی)، یک‌چهارم نهایی (۴ بازی)، نیمه‌نهایی (۲ بازی) و فینال.",
      term1:function(f){return "ورودی هر بازیکن "+f+" است."},
      term2:function(s){return "ظرفیت مسابقه "+s+" نفر است."},
      term3:"ثبت‌نام فقط از طریق تماس با آقای حمید عرب‌خانی انجام می‌شود."},
    en:{open:"Tournament",back:"Back",tour:"Tournament",fee:"Entry fee",cap:"Players",kind:"Format",ko:"Knockout",wins:"Win a match at",hands:"hands",toman:"toman",person:"players",
      registered:"registered",of:"of",seats:"seats left",bracket:"Bracket",swipe:"Swipe sideways to see the full bracket.",
      r16:"Round of 16",qf:"Quarter-finals",sf:"Semi-finals",fin:"Final",game:"Match",
      up:"Upcoming",live:"Live",done:"Finished",seat:"Open seat",tbd:"Winner of previous match",champ:"Champion",
      rulesT:"Game rules",termsT:"Entry conditions",regT:"How to register",regP:"To register, call this number:",call:"Call",
      rule1:"Single knockout: the loser of each match is out and the winner moves on to the next round.",
      rule2:function(n){return "In every match, the first player to win "+n+" hands wins the match."},
      rule3:"16-player bracket: Round of 16 (8 matches), quarter-finals (4), semi-finals (2) and the final.",
      term1:function(f){return "The entry fee is "+f+" per player."},
      term2:function(s){return "The tournament is limited to "+s+" players."},
      term3:"Registration is only by phone, through Mr. Hamid Arabkhani."}
  };
  var BW=156,BH=76,GAP=40,PAD=16,S=96,TOP=74,COLS=7;
  var T=null,lang="fa",page=null,built=false;
  function L(){return document.documentElement.lang==="en"?"en":"fa"}
  function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
  function pick(o){if(!o)return"";return(lang==="en"&&o.en)?o.en:(o.fa||"")}
  function nf(v){return new Intl.NumberFormat(lang==="fa"?"fa-IR":"en-US").format(v)}
  function num(v){return typeof v==="number"&&isFinite(v)}
  function okPhoto(p){if(typeof p!=="string")return false;if(p.indexOf(API+"/photo/")===0)return/^[A-Za-z0-9_\-\/.:?=]+$/.test(p);return/^img\/[A-Za-z0-9_\-\/.]+$/.test(p)&&p.indexOf("..")<0}
  function pname(i){var p=T.players&&T.players[i];return p&&typeof p.name==="string"?p.name.trim():""}
  /* bracket model */
  function mt(r,k){var a=T.matches&&T.matches[r];return(a&&a[k])||{status:"upcoming"}}
  var memo={};
  function parts(r,k){
    if(r==="r16")return[2*k,2*k+1];
    var from={qf:"r16",sf:"qf",final:"sf"}[r];
    return[win(from,2*k),win(from,2*k+1)];
  }
  function win(r,k){
    var key=r+k;if(key in memo)return memo[key];
    var m=mt(r,k),res=null;
    if(m.status==="done"&&num(m.sa)&&num(m.sb)&&m.sa!==m.sb){var p=parts(r,k);res=m.sa>m.sb?p[0]:p[1]}
    memo[key]=res;return res;
  }
  function colX(c){return PAD+c*(BW+GAP)}
  function build(){
    var t=TX[lang],size=T.size||16,wins=T.winsToTake||7;
    page.textContent="";
    var inn=el("div","tour-in");page.appendChild(inn);
    var bar=el("div","tour-bar");
    var bk=el("button","round");bk.type="button";bk.setAttribute("aria-label",t.back);bk.innerHTML=BACK;bk.onclick=close;
    bar.appendChild(bk);bar.appendChild(el("b",null,t.tour));inn.appendChild(bar);
    /* hero */
    var h=el("div","tour-hero");var s=el("span");s.innerHTML=TRO;h.appendChild(s.firstChild);
    h.appendChild(el("h2",null,pick(T.title)));h.appendChild(el("p",null,pick(T.lede)));
    if(T.status)h.appendChild(el("span","tour-chip",pick(T.status)));
    inn.appendChild(h);
    /* facts */
    var f=el("div","tour-facts");
    function fact(v,l){var d=el("div","tour-fact");d.appendChild(el("b",null,v));d.appendChild(el("span",null,l));f.appendChild(d)}
    var feeTxt=nf(T.fee||0)+" "+t.toman;
    fact(feeTxt,t.fee);fact(nf(size)+" "+t.person,t.cap);fact(t.ko,t.kind);fact(nf(wins)+" "+t.hands,t.wins);
    inn.appendChild(f);
    /* capacity */
    var reg=0;for(var i=0;i<size;i++)if(pname(i))reg++;
    var cp=el("div","tour-cap");cp.appendChild(el("span",null,nf(reg)+" "+t.of+" "+nf(size)+" "+t.registered));cp.appendChild(el("span",null,nf(size-reg)+" "+t.seats));
    var bw=el("div","tour-barwrap"),bi=el("i");bi.style.width=Math.round(reg/size*100)+"%";bw.appendChild(bi);
    inn.appendChild(cp);inn.appendChild(bw);
    /* bracket */
    var sec=el("section","tour-sec");sec.appendChild(el("h3",null,t.bracket));sec.appendChild(el("p","tour-note",t.swipe));
    var sc=el("div","tour-scroll");sc.tabIndex=0;sc.setAttribute("role","region");sc.setAttribute("aria-label",t.bracket);
    var W=2*PAD+COLS*BW+(COLS-1)*GAP,H=TOP+4*S+22;
    var br=el("div","tour-br");br.style.width=W+"px";br.style.height=H+"px";
    var NS="http://www.w3.org/2000/svg";
    var svg=document.createElementNS(NS,"svg");svg.setAttribute("class","lines");svg.setAttribute("width",W);svg.setAttribute("height",H);svg.setAttribute("viewBox","0 0 "+W+" "+H);svg.setAttribute("aria-hidden","true");
    br.appendChild(svg);
    memo={};
    /* positions: {round,k,col,cy} */
    var pos={};
    function P(r,k,col,cy){pos[r+k]={r:r,k:k,col:col,cy:cy}}
    var i2;
    for(i2=0;i2<4;i2++){P("r16",i2,0,TOP+(i2+.5)*S);P("r16",4+i2,6,TOP+(i2+.5)*S)}
    P("qf",0,1,(pos.r160.cy+pos.r161.cy)/2);P("qf",1,1,(pos.r162.cy+pos.r163.cy)/2);
    P("qf",2,5,(pos.r164.cy+pos.r165.cy)/2);P("qf",3,5,(pos.r166.cy+pos.r167.cy)/2);
    P("sf",0,2,(pos.qf0.cy+pos.qf1.cy)/2);P("sf",1,4,(pos.qf2.cy+pos.qf3.cy)/2);
    P("final",0,3,(pos.sf0.cy+pos.sf1.cy)/2);
    /* column labels */
    [[0,t.r16],[1,t.qf],[2,t.sf],[3,t.fin],[4,t.sf],[5,t.qf],[6,t.r16]].forEach(function(c){
      var l=el("div",null,c[1]);l.style.cssText="position:absolute;top:14px;width:"+BW+"px;left:"+colX(c[0])+"px;text-align:center;color:var(--muted);font-size:.78rem";br.appendChild(l);
    });
    /* connectors */
    function link(from,to,leftSide){
      var a=pos[from],b=pos[to],x1,x2;
      if(leftSide){x1=colX(a.col)+BW;x2=colX(b.col)}else{x1=colX(a.col);x2=colX(b.col)+BW}
      var xm=(x1+x2)/2,p=document.createElementNS(NS,"path");
      p.setAttribute("d","M"+x1+" "+a.cy+"H"+xm+"V"+b.cy+"H"+x2);
      if(win(a.r,a.k)!=null)p.setAttribute("class","win");
      svg.appendChild(p);
    }
    for(i2=0;i2<8;i2++)link("r16"+i2,"qf"+(i2>>1),i2<4);
    for(i2=0;i2<4;i2++)link("qf"+i2,"sf"+(i2>>1),i2<2);
    link("sf0","final0",true);link("sf1","final0",false);
    /* match boxes */
    var n=0;
    ["r16","qf","sf","final"].forEach(function(r){
      var cnt={r16:8,qf:4,sf:2,final:1}[r];
      for(var k=0;k<cnt;k++){
        n++;var ps=pos[r+k],m=mt(r,k),pp=parts(r,k);
        var st=m.status==="live"?"live":(m.status==="done"?"done":"up");
        var box=el("div","tm "+st);box.style.left=colX(ps.col)+"px";box.style.top=(ps.cy-BH/2)+"px";
        var hd=el("div","tm-h");hd.appendChild(el("span",null,t.game+" "+nf(n)));hd.appendChild(el("span",null,t[st]));box.appendChild(hd);
        var wi=win(r,k);
        [0,1].forEach(function(j){
          var pi=pp[j],nm=pi!=null?pname(pi):"";
          var row=el("div","tm-r"+(nm?"":" empty"));
          if(m.status==="done"&&wi!=null)row.className+=(pi===wi?" w":" l");
          var av=el("span","av");
          if(nm){
            var ph=T.players[pi].photo;
            if(okPhoto(ph)){var im=new Image();im.alt="";im.decoding="async";im.loading="lazy";im.src=ph;im.onerror=function(){im.remove();av.textContent=nm.charAt(0)};av.appendChild(im)}
            else av.textContent=nm.charAt(0);
          }else av.textContent="؟";
          row.appendChild(av);
          row.appendChild(el("span","nm2",nm||(r==="r16"?t.seat:t.tbd)));
          var sv=j===0?m.sa:m.sb;
          row.appendChild(el("span","sc",(num(sv)&&(m.status==="done"||m.status==="live"))?nf(sv):""));
          box.appendChild(row);
        });
        br.appendChild(box);
      }
    });
    /* champion */
    var cw=win("final",0),fp=pos.final0;
    var ch=el("div","tour-champ");ch.style.left=colX(3)+"px";ch.style.top=(fp.cy-BH/2-92)+"px";
    var cs=el("span");cs.innerHTML=TRO;ch.appendChild(cs.firstChild);
    ch.appendChild(el("small",null,t.champ));
    if(cw!=null&&pname(cw))ch.appendChild(el("b",null,pname(cw)));
    br.appendChild(ch);
    sc.appendChild(br);sec.appendChild(sc);
    var lg=el("div","tour-legend");
    [["#a8957d",t.up],["#e0584a",t.live],["#c9a15a",t.done]].forEach(function(x){var s2=el("span");var d=el("i");d.style.background=x[0];s2.appendChild(d);s2.appendChild(document.createTextNode(x[1]));lg.appendChild(s2)});
    sec.appendChild(lg);inn.appendChild(sec);
    /* rules */
    var r1=el("section","tour-sec");r1.appendChild(el("h3",null,t.rulesT));
    var ul=el("ul","tour-list");[t.rule1,t.rule2(nf(wins)),t.rule3].forEach(function(x){ul.appendChild(el("li",null,x))});r1.appendChild(ul);inn.appendChild(r1);
    /* terms */
    var r2=el("section","tour-sec");r2.appendChild(el("h3",null,t.termsT));
    var u2=el("ul","tour-list");[t.term1(feeTxt),t.term2(nf(size)),t.term3].forEach(function(x){u2.appendChild(el("li",null,x))});r2.appendChild(u2);inn.appendChild(r2);
    /* how to register */
    var r3=el("section","tour-sec");r3.appendChild(el("h3",null,t.regT));
    var fr=el("div","frame"),fi=el("div","frame-in tour-reg");fr.appendChild(fi);
    var c=T.contact||{},ph=String(c.phone||"").replace(/[^\d+]/g,"");
    fi.appendChild(el("p",null,t.regP));
    fi.appendChild(el("div","who2",pick(c.name)));
    var pd=el("span","ph2",ph);fi.appendChild(pd);
    var a=el("a","btn",t.call+" "+pick(c.name));a.href="tel:"+ph;fi.appendChild(a);
    r3.appendChild(fr);inn.appendChild(r3);
    page.scrollTop=0;
    requestAnimationFrame(function(){sc.scrollLeft=Math.max(0,(sc.scrollWidth-sc.clientWidth)/2)});
  }
  function open(){page.hidden=false;lang=L();build();refresh();var b=page.querySelector(".round");if(b)b.focus()}
  function close(){page.hidden=true}
  function init(){
    if(!T||T.enabled===false)return;
    lang=L();
    page=el("div","tour-page");page.id="tour";page.hidden=true;page.setAttribute("role","dialog");page.setAttribute("aria-modal","true");
    document.body.appendChild(page);
    var dock=document.querySelector(".dock"),map=document.getElementById("dMap");
    var b=el("button");b.id="dTour";b.type="button";b.innerHTML=DOCK;b.setAttribute("aria-label",TX[lang].open);
    b.onclick=open;if(dock)dock.insertBefore(b,map||null);
    function chip(){
      var ul=document.getElementById("chips");if(!ul||ul.querySelector(".chip-tour"))return;
      var li=el("li"),c=el("button","chip chip-tour");c.type="button";c.innerHTML=DOCK;c.appendChild(el("span",null,TX[lang].open));
      c.onclick=open;li.appendChild(c);ul.insertBefore(li,ul.firstChild);
    }
    var cu=document.getElementById("chips");
    if(cu){chip();new MutationObserver(function(){lang=L();chip()}).observe(cu,{childList:true})}
    document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!page.hidden)close()});
    new MutationObserver(function(){lang=L();b.setAttribute("aria-label",TX[lang].open);if(!page.hidden){var y=page.scrollTop;build();page.scrollTop=y}}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  }
  var BASE=null,LAST="";
  function merge(st){
    var d=JSON.parse(JSON.stringify(BASE));
    if(st&&st.players&&st.matches){d.players=st.players;d.matches=st.matches;if(st.status)d.status=st.status}
    return d;
  }
  function refresh(){
    return fetch(API+"/api/state",{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(st){
      var k=JSON.stringify(st);if(k===LAST)return;LAST=k;
      T=merge(st);
      if(page&&!page.hidden){var y=page.scrollTop,sc=page.querySelector(".tour-scroll"),x=sc?sc.scrollLeft:0;build();var n=page.querySelector(".tour-scroll");page.scrollTop=y;if(n)requestAnimationFrame(function(){n.scrollLeft=x})}
    }).catch(function(){});
  }
  fetch("tournament.json",{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){BASE=d;T=d;return refresh().then(function(){},function(){})}).then(function(){init();setInterval(function(){if(page&&!page.hidden&&!document.hidden)refresh()},10000)}).catch(function(){});
})();
