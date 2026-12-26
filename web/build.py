from pathlib import Path


def tag(name, attrs="", inner=""):
    a = f" {attrs}" if attrs else ""
    if name in ("meta", "input"):
        return f"<{name}{a} />"
    return f"<{name}{a}>{inner}</{name}>"


css = """
:root{--bg:#16181d;--card:#1f2229;--hov:#282c35;--inp:#121418;--brd:#2e333e;--txt:#f3f4f6;--mut:#9ca3af;--acc:#22c55e;--adk:#052e16;--blu:#38bdf8;--gld:#eab308;--red:#ef4444;--sql:#ebecd0;--sqd:#779556}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;user-select:none}
html,body{height:100%;width:100%;background:#0d0e11;color:var(--txt);font-family:system-ui,-apple-system,sans-serif;overscroll-behavior:none;overflow:hidden}
#app{max-width:480px;height:100%;margin:0 auto;background:var(--bg);display:flex;flex-direction:column;position:relative;border-inline:1px solid var(--brd)}
.top{height:50px;padding:0 14px;display:flex;align-items:center;justify-content:space-between;background:var(--card);border-bottom:1px solid var(--brd);flex-shrink:0}
.pill-u{display:flex;align-items:center;gap:8px;font-weight:700;font-size:13px}
.ava{width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#22c55e,#0ea5e9);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;color:#fff}
.bdg{font-size:10px;font-weight:800;padding:3px 6px;border-radius:6px;background:rgba(34,197,94,.15);color:var(--acc);border:1px solid rgba(34,197,94,.35)}
.ibtn{background:none;border:none;color:var(--mut);font-size:17px;cursor:pointer;padding:5px}
.scr{flex:1;overflow-y:auto;padding:12px;display:none;flex-direction:column;gap:10px}.scr.act{display:flex}
.crd{background:var(--card);border:1px solid var(--brd);border-radius:12px;padding:12px}
.cttl{font-size:11px;font-weight:700;text-transform:uppercase;color:var(--mut);margin-bottom:8px;display:flex;justify-content:space-between;align-items:center}
.btnp{width:100%;background:var(--acc);color:var(--adk);font-weight:800;font-size:15px;border:none;border-radius:10px;padding:12px;cursor:pointer}
.btns{background:var(--hov);color:var(--txt);border:1px solid var(--brd);border-radius:9px;padding:9px 10px;font-weight:600;font-size:12px;cursor:pointer}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.g4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.tcb{background:var(--inp);border:1px solid var(--brd);border-radius:9px;padding:9px 4px;text-align:center;cursor:pointer}
.tcb.sel{border-color:var(--acc);background:rgba(34,197,94,.14)}.tcb strong{display:block;font-size:13px;color:#fff}.tcb span{font-size:10px;color:var(--mut)}
.prow{display:flex;gap:6px;overflow-x:auto}.pil{padding:5px 10px;border-radius:16px;background:var(--inp);border:1px solid var(--brd);font-size:11px;font-weight:600;color:var(--mut);white-space:nowrap;cursor:pointer}
.pil.act{background:var(--acc);color:var(--adk);border-color:var(--acc)}
.seg{display:flex;background:var(--inp);padding:3px;border-radius:9px;border:1px solid var(--brd)}
.sbtn{flex:1;padding:7px;border:none;background:transparent;color:var(--mut);font-weight:700;font-size:12px;border-radius:6px;cursor:pointer}.sbtn.act{background:var(--hov);color:#fff}
#screen-board{padding:4px 0;justify-content:space-between;gap:4px}
.pstrip{padding:2px 10px;display:flex;align-items:center;justify-content:space-between}
.clk{background:var(--card);border:1px solid var(--brd);padding:4px 10px;border-radius:7px;font-family:monospace;font-size:15px;font-weight:800;color:var(--mut)}
.clk.act{background:#fff;color:#000}.clk.low{background:var(--red);color:#fff}
.bcont{display:flex;align-items:stretch;justify-content:center;width:100%;padding:0 6px;gap:5px}
.evout{width:16px;background:#18181b;border:1px solid var(--brd);border-radius:4px;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;flex-shrink:0}
.evfill{width:100%;height:50%;background:#f3f4f6;transition:height .3s}
.evlbl{position:absolute;top:3px;left:0;right:0;text-align:center;font-size:8px;font-weight:800;color:#9ca3af;writing-mode:vertical-rl;transform:rotate(180deg);margin:auto;z-index:1;mix-blend-mode:difference}
.bwrap{flex:1;min-width:0;max-width:min(400px,100%);aspect-ratio:1/1;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);position:relative;border-radius:4px;overflow:hidden;touch-action:none}
.sq{display:flex;align-items:center;justify-content:center;position:relative;font-size:clamp(24px,8.5vw,40px);cursor:pointer;line-height:1}
.sq.l{background:var(--sql)}.sq.d{background:var(--sqd)}.sq.sel{background:rgba(255,255,0,.55)!important}.sq.lm{background:rgba(246,246,105,.45)!important}.sq.chk{background:rgba(239,68,68,.78)!important}.sq.pm{background:rgba(239,68,68,.42)!important}
.dot{width:26%;height:26%;border-radius:50%;background:rgba(0,0,0,.25);pointer-events:none}.ring{width:82%;height:82%;border-radius:50%;border:4px solid rgba(0,0,0,.25);position:absolute;pointer-events:none}
.cf{position:absolute;bottom:1px;right:2px;font-size:8px;font-weight:800;opacity:.7;pointer-events:none;color:#111}.cr{position:absolute;top:1px;left:2px;font-size:8px;font-weight:800;opacity:.7;pointer-events:none;color:#111}
.pw{color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 1px #000;pointer-events:none}.pb{color:#18181b;text-shadow:0 1px 1px rgba(255,255,255,.35);pointer-events:none}
#ghost{position:fixed;pointer-events:none;z-index:9999;font-size:44px;transform:translate(-50%,-65%);display:none}
#pfh{display:none;margin:0 6px;padding:5px 8px;background:rgba(34,197,94,.16);border:1px solid rgba(34,197,94,.45);border-radius:7px;align-items:center;justify-content:space-between;font-size:11px}#pfh.vis{display:flex}
.pgnr{display:flex;align-items:center;background:var(--inp);border-block:1px solid var(--brd);padding:3px 6px;gap:5px}
.sbtn2{background:var(--card);border:1px solid var(--brd);color:var(--txt);font-size:10px;font-weight:800;padding:4px 6px;border-radius:5px;cursor:pointer}.sbtn2:disabled{opacity:.35}
.pgns{flex:1;font-size:11px;color:var(--mut);white-space:nowrap;overflow-x:auto;display:flex;align-items:center;gap:4px}
.chip{padding:2px 4px;border-radius:4px;cursor:pointer}.chip.ap{background:var(--acc);color:var(--adk);font-weight:800}
.pmp{display:none;background:rgba(239,68,68,.2);border:1px solid var(--red);color:#fca5a5;font-size:10px;font-weight:800;padding:2px 6px;border-radius:5px;cursor:pointer}
.bctrls{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;padding:0 6px}
.cbtn{background:var(--card);border:1px solid var(--brd);color:var(--txt);padding:6px 2px;border-radius:7px;font-size:9px;font-weight:600;display:flex;flex-direction:column;align-items:center;gap:1px;cursor:pointer}
.palr{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.palb{background:var(--inp);border:1px solid var(--brd);border-radius:8px;padding:6px 2px;font-size:22px;text-align:center;cursor:pointer}.palb.sel{border-color:var(--acc);background:rgba(34,197,94,.18)}
#promo{position:absolute;inset:0;background:rgba(0,0,0,.75);display:none;align-items:center;justify-content:center;z-index:40;padding:16px}#promo.opn{display:flex}
.pcard{background:var(--card);border:1px solid var(--brd);border-radius:14px;padding:14px;width:100%;max-width:300px;text-align:center}
.pgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px}.pcho{background:var(--inp);border:1px solid var(--brd);border-radius:10px;padding:10px 4px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px}
.bnav{height:54px;background:var(--card);border-top:1px solid var(--brd);display:grid;grid-template-columns:repeat(5,1fr);flex-shrink:0}
.nitem{background:none;border:none;color:var(--mut);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:10px;font-weight:600;cursor:pointer}.nitem span{font-size:17px}.nitem.act{color:var(--acc)}
.mbg{position:absolute;inset:0;background:rgba(0,0,0,.78);display:none;align-items:flex-end;z-index:50}.mbg.opn{display:flex}
.msht{width:100%;max-height:88%;background:var(--card);border-radius:18px 18px 0 0;border-top:1px solid var(--brd);padding:16px;overflow-y:auto;display:flex;flex-direction:column;gap:10px}
.trow{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--brd);font-size:13px}
textarea.iob{width:100%;background:var(--inp);border:1px solid var(--brd);border-radius:8px;color:var(--txt);font-family:monospace;font-size:11px;padding:8px;resize:none;user-select:text;-webkit-user-select:text}
"""

js = r"""
const SK='gm_pro_v6';
const DEF={r:{bul:1720,bli:1845,rap:1850,puz:1945},s:{w:6,l:3,d:1,st:3,sv:14},o:{th:'green',aq:false,pm:true,ev:true,dt:true,sd:true},sg:null};
let D=(()=>{try{const x=JSON.parse(localStorage.getItem(SK));if(x)return{...DEF,...x,r:{...DEF.r,...x.r},s:{...DEF.s,...x.s},o:{...DEF.o,...x.o}};}catch(e){}return JSON.parse(JSON.stringify(DEF));})();
function saveD(){try{localStorage.setItem(SK,JSON.stringify(D));}catch(e){}updUI();}
function resetD(){localStorage.removeItem(SK);D=JSON.parse(JSON.stringify(DEF));applyO();updUI();closeM('m-set');}
function updUI(){
  document.getElementById('helo').textContent=`Rapid ${D.r.rap} • Blitz ${D.r.bli}`;
  document.getElementById('hpuz').textContent=D.r.puz; document.getElementById('pelo').textContent=D.r.puz;
  document.getElementById('hstr').textContent=`🔥 ${D.s.st} Streak`; document.getElementById('hrec').textContent=`${D.s.w}W-${D.s.l}L-${D.s.d}D`;
  document.getElementById('hsol').textContent=`${D.s.sv} Solved`;
  document.getElementById('pbul').textContent=`⚡ ${D.r.bul}`; document.getElementById('pbli').textContent=`🔥 ${D.r.bli}`;
  document.getElementById('prap').textContent=`⏱️ ${D.r.rap}`; document.getElementById('ppuz').textContent=`🧩 ${D.r.puz}`;
  const rc=document.getElementById('rcard');
  if(D.sg&&!D.sg.over){rc.style.display='block';document.getElementById('rtxt').textContent=`Move ${Math.max(1,Math.ceil(D.sg.mvs/2))} • vs ${D.sg.opp}`;}else rc.style.display='none';
}
function applyO(){
  const o=D.o;
  document.getElementById('oaq').checked=o.aq; document.getElementById('opm').checked=o.pm;
  document.getElementById('oev').checked=o.ev; document.getElementById('odt').checked=o.dt; document.getElementById('osd').checked=o.sd;
  document.getElementById('evbox').style.display=o.ev?'flex':'none';
  const th={green:['#ebecd0','#779556'],wood:['#f0d9b5','#b58863'],ice:['#dee3e6','#8ca2ad'],slate:['#9ca3af','#4b5563']}[o.th]||['#ebecd0','#779556'];
  document.documentElement.style.setProperty('--sql',th[0]); document.documentElement.style.setProperty('--sqd',th[1]);
  document.querySelectorAll('#tgrid .tcb').forEach(b=>b.classList.toggle('sel',b.dataset.t===o.th));
}
function saveO(){
  D.o={th:D.o.th,aq:document.getElementById('oaq').checked,pm:document.getElementById('opm').checked,ev:document.getElementById('oev').checked,dt:document.getElementById('odt').checked,sd:document.getElementById('osd').checked};
  if(!D.o.pm)clearPM(); applyO(); saveD(); renderBoard();
}
function setTh(k){D.o.th=k;applyO();saveD();}
let sfW=null,sfR=false,sfCb=null;
function initSF(){
  const b=document.getElementById('sfb');
  sfR=false;
  b.textContent='Local AI';
}
function setEv(p,t=null){const c=Math.max(-10,Math.min(10,p));document.getElementById('evfill').style.height=(50+(c/10)*45)+'%';document.getElementById('evtxt').textContent=t||((p>0?'+':'')+p.toFixed(1));}
function evalSt(ch){const v={p:100,n:320,b:330,r:500,q:900,k:20000},b=ch.board();let t=0;for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=b[r][c];if(p)t+=p.color==='w'?v[p.type]:-v[p.type];}return t;}
function mm(ch,d,a,b,mx){
  if(d===0||ch.game_over())return evalSt(ch);
  const mvs=ch.moves();
  if(mx){let v=-999999;for(const m of mvs){ch.move(m);v=Math.max(v,mm(ch,d-1,a,b,false));ch.undo();a=Math.max(a,v);if(b<=a)break;}return v;}
  else{let v=999999;for(const m of mvs){ch.move(m);v=Math.min(v,mm(ch,d-1,a,b,true));ch.undo();b=Math.min(b,v);if(b<=a)break;}return v;}
}
function fbMove(ch,lv){
  const mvs=ch.moves({verbose:true});if(!mvs.length)return null;
  if(lv===1)return mvs[Math.floor(Math.random()*mvs.length)];
  const w=ch.turn()==='w';let best=mvs[0],bv=w?-999999:999999;mvs.sort(()=>Math.random()-.5);
  for(const m of mvs){ch.move(m);const v=mm(ch,lv>=3?1:0,-999999,999999,!w);ch.undo();if((w&&v>bv)||(!w&&v<bv)){bv=v;best=m;}}
  setEv(bv/100);return best;
}
const UNI={w:{p:'♙',n:'♘',b:'♗',r:'♖',q:'♕',k:'♔'},b:{p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'}};
const VAL={p:1,n:3,b:3,r:5,q:9,k:0},FL=['a','b','c','d','e','f','g','h'];
let G=new Chess(),sel=null,leg=new Array(),lmv=null,flip=false,vPly=null,pPro=null,pmQ=new Array();
let dFrom=null,dMov=false,dX=0,dY=0,mode='bot',bLvl=2,pCol='w',bSec=600,iSec=0,wT=600,bT=600,tmr=null,over=false;
function tone(f,t='sine',d=.07){if(!D.o.sd)return;try{const c=new(window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(.07,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+d);setTimeout(()=>c.close().catch(()=>{}),Math.ceil(d*1000)+50);}catch(e){}}
function goTab(t){document.querySelectorAll('.scr').forEach(s=>s.classList.remove('act'));document.getElementById('screen-'+t).classList.add('act');document.querySelectorAll('.nitem').forEach(b=>b.classList.toggle('act',b.dataset.t===t));if(t==='board')renderBoard();if(t==='puzzles')renderPuz();if(t==='editor')renderEd();}
function openM(id){document.getElementById(id).classList.add('opn');}
function closeM(id){document.getElementById(id).classList.remove('opn');}
window.handleAndroidBack=function(){
  const openModal=['m-set','m-pgn','m-rev'].find(id=>document.getElementById(id).classList.contains('opn'));
  if(openModal){closeM(openModal);return true;}
  if(document.getElementById('promo').classList.contains('opn')){cancelPro();return true;}
  if(!document.getElementById('screen-home').classList.contains('act')){goTab('home');return true;}
  return false;
};
document.addEventListener('keydown',e=>{
  const tg=document.activeElement?.tagName.toLowerCase();if(tg==='textarea'||tg==='input')return;
  if(e.key==='Escape'){['m-rev','m-pgn','m-set'].forEach(closeM);cancelPro();clearPM();}
  if(!document.getElementById('screen-board').classList.contains('act'))return;
  if(e.key==='ArrowLeft'){e.preventDefault();scStep(-1);}
  if(e.key==='ArrowRight'){e.preventDefault();scStep(1);}
  if(e.key==='ArrowUp'||e.key==='Home'){e.preventDefault();scTo(0);}
  if(e.key==='ArrowDown'||e.key==='End'){e.preventDefault();scLive();}
});
function getView(){
  const h=G.history({verbose:true});
  if(vPly===null||vPly>=h.length)return{ch:G,mv:lmv,live:true,ply:h.length,tot:h.length};
  const r=new Chess();let s=null;for(let i=0;i<vPly;i++)s=r.move(h[i]);
  return{ch:r,mv:s,live:false,ply:vPly,tot:h.length};
}
function scTo(p){const t=G.history().length;vPly=p<=0?(t?0:null):(p>=t?null:p);sel=null;leg=new Array();tone(300,'sine',.04);renderBoard();}
function scStep(d){const t=G.history().length;if(!t)return;const c=vPly===null?t:vPly;scTo(Math.max(0,Math.min(t,c+d)));}
function scLive(){if(vPly!==null){vPly=null;sel=null;leg=new Array();renderBoard();}}
function playFromHere(){
  if(vPly===null)return;
  const h=G.history({verbose:true}),b=new Chess();let l=null;for(let i=0;i<vPly;i++)l=b.move(h[i]);
  G=b;vPly=null;lmv=l;sel=null;leg=new Array();over=G.game_over();clearPM();
  if(mode==='pass')pCol=G.turn();saveG();updClk();startTmr();renderBoard();tone(580,'triangle',.09);
  if(!over&&mode!=='pass'&&G.turn()!==pCol)setTimeout(botMv,280);
}
function setMode(m,b){mode=m;b.parentElement.querySelectorAll('.sbtn').forEach(x=>x.classList.remove('act'));b.classList.add('act');document.getElementById('bcard').style.display=m==='bot'?'block':'none';}
function setTC(s,i,el){bSec=s;iSec=i;document.querySelectorAll('#tcg .tcb').forEach(x=>x.classList.remove('sel'));el.classList.add('sel');}
function setLvl(l,lb,b){bLvl=l;document.getElementById('blbl').textContent=lb;b.parentElement.querySelectorAll('.pil').forEach(x=>x.classList.remove('act'));b.classList.add('act');}
function setCol(c,b){pCol=c;b.parentElement.querySelectorAll('.sbtn').forEach(x=>x.classList.remove('act'));b.classList.add('act');}
function startPre(s,i){bSec=s;iSec=i;launch();}
function updNames(){
  const opp=mode==='bot'?`Local AI (Lvl ${bLvl})`:(mode==='online'?'IM_MagnusFan':'Player 2');
  document.getElementById('tname').textContent=flip?`GrandmasterAlex (${D.r.rap})`:opp;
  document.getElementById('bname').textContent=flip?opp:`GrandmasterAlex (${D.r.rap})`;
}
function saveG(){const opp=mode==='bot'?`Local AI (Lvl ${bLvl})`:(mode==='online'?'IM_MagnusFan':'Player 2');D.sg={pgn:G.pgn(),fen:G.fen(),mvs:G.history().length,wT,bT,bSec,iSec,pCol,mode,bLvl,opp,over};saveD();}
function launch(fen=null){
  G=fen?new Chess(fen):new Chess();vPly=null;sel=null;leg=new Array();lmv=null;over=false;clearPM();
  wT=bSec;bT=bSec;flip=(pCol==='b');setEv(0);updNames();
  saveG();goTab('board');updClk();startTmr();
  if(!over&&mode!=='pass'&&G.turn()!==pCol)setTimeout(botMv,350);
}
function fmt(s){const m=Math.floor(Math.max(0,s)/60),r=Math.max(0,s)%60;return String(m).padStart(2,'0')+':'+String(r).padStart(2,'0');}
function startTmr(){if(tmr)clearInterval(tmr);tmr=setInterval(()=>{if(over)return;if(G.turn()==='w'){wT--;if(wT<=0)endG('Black won on time!',pCol==='b'?'win':'loss');}else{bT--;if(bT<=0)endG('White won on time!',pCol==='w'?'win':'loss');}updClk();},1000);}
function updClk(){
  const te=document.getElementById('tclk'),be=document.getElementById('bclk'),ts=flip?wT:bT,bs=flip?bT:wT;
  te.textContent=fmt(ts);be.textContent=fmt(bs);
  const tt=(flip&&G.turn()==='w')||(!flip&&G.turn()==='b');
  te.classList.toggle('act',tt&&!over);be.classList.toggle('act',!tt&&!over);
  te.classList.toggle('low',ts<=15);be.classList.toggle('low',bs<=15);
}
function updPmUI(){const b=document.getElementById('pmclr');b.style.display=pmQ.length?'inline-block':'none';b.textContent=`✕ PM (${pmQ.length})`;}
function clearPM(){pmQ=new Array();updPmUI();renderBoard();}
function runPM(){
  if(!pmQ.length||over||(mode!=='pass'&&G.turn()!==pCol))return;
  const p=pmQ.shift();updPmUI();
  const m=G.move({from:p.f,to:p.t,promotion:p.pr||'q'});
  if(m){vPly=null;lmv=m;sel=null;leg=new Array();if(m.color==='w')wT+=iSec;else bT+=iSec;tone(m.captured?240:480,'triangle',.06);renderBoard();updClk();saveG();if(!chkEnd()&&mode!=='pass')setTimeout(botMv,200);}
  else{clearPM();tone(150,'sawtooth',.09);}
}
function openPro(f,t,c,isPm){
  pPro={f,t,c,isPm};const g=document.getElementById('pgrid');g.innerHTML='';
  [['q','Queen'],['r','Rook'],['b','Bishop'],['n','Knight']].forEach(([tp,lb])=>{
    const b=document.createElement('button');b.className='pcho';
    b.innerHTML=`<span class="${c==='w'?'pw':'pb'}" style="font-size:32px">${UNI[c][tp]}</span><span style="font-size:10px;color:var(--mut)">${lb}</span>`;
    b.onclick=()=>{document.getElementById('promo').classList.remove('opn');const x=pPro;pPro=null;execMv(x.f,x.t,tp,x.isPm);};
    g.appendChild(b);
  });
  document.getElementById('promo').classList.add('opn');
}
function cancelPro(){document.getElementById('promo').classList.remove('opn');pPro=null;sel=null;leg=new Array();renderBoard();}
function execMv(f,t,pr,isPm){
  if(!isPm){
    const m=G.move({from:f,to:t,promotion:pr});if(!m)return false;
    vPly=null;lmv=m;sel=null;leg=new Array();if(m.color==='w')wT+=iSec;else bT+=iSec;
    tone(m.captured?220:440,'triangle',.07);renderBoard();updClk();saveG();
    if(!chkEnd()&&mode!=='pass')setTimeout(botMv,240);return true;
  }else{pmQ.push({f,t,pr});sel=null;leg=new Array();updPmUI();tone(320,'sine',.05);renderBoard();return true;}
}
function tryMv(f,t){
  if(over||!f||!t||f===t)return false;if(vPly!==null)vPly=null;
  const mt=mode==='pass'||G.turn()===pCol,pc=G.get(f);
  const np=pc&&pc.type==='p'&&((pc.color==='w'&&t[1]==='8')||(pc.color==='b'&&t[1]==='1'));
  if(mt){if(!G.moves({square:f,verbose:true}).some(m=>m.to===t))return false;if(np&&!D.o.aq){openPro(f,t,pc.color,false);return true;}return execMv(f,t,'q',false);}
  if(D.o.pm&&mode!=='pass'&&pc){if(np&&!D.o.aq){openPro(f,t,pc.color,true);return true;}return execMv(f,t,'q',true);}
  return false;
}
function sqAt(x,y){const r=document.getElementById('chessboard').getBoundingClientRect();if(x<r.left||x>r.right||y<r.top||y>r.bottom)return null;const ci=Math.floor(((x-r.left)/r.width)*8),ri=Math.floor(((y-r.top)/r.height)*8);return FL[flip?7-ci:ci]+(8-(flip?7-ri:ri));}
function renderBoard(){
  const{ch,mv,live,ply,tot}=getView(),bd=document.getElementById('chessboard');bd.innerHTML='';
  const st=ch.board(),pms=new Set();if(live)pmQ.forEach(p=>{pms.add(p.f);pms.add(p.t);});
  for(let ri=0;ri<8;ri++)for(let ci=0;ci<8;ci++){
    const r=flip?7-ri:ri,c=flip?7-ci:ci,sq=FL[c]+(8-r),pc=st[r][c],d=document.createElement('div');
    d.className='sq '+((r+c)%2===0?'l':'d');
    if(live&&sel===sq)d.classList.add('sel');
    if(mv&&(mv.from===sq||mv.to===sq))d.classList.add('lm');
    if(pms.has(sq))d.classList.add('pm');
    if(pc&&pc.type==='k'&&pc.color===ch.turn()&&ch.in_check())d.classList.add('chk');
    if(pc){const s=document.createElement('span');s.className=pc.color==='w'?'pw':'pb';s.textContent=UNI[pc.color][pc.type];d.appendChild(s);}
    if(live&&D.o.dt&&leg.includes(sq)){const m=document.createElement('div');m.className=pc?'ring':'dot';d.appendChild(m);}
    if(ci===0){const rk=document.createElement('span');rk.className='cr';rk.textContent=8-r;d.appendChild(rk);}
    if(ri===7){const fl=document.createElement('span');fl.className='cf';fl.textContent=FL[c];d.appendChild(fl);}
    bd.appendChild(d);
  }
  const h=ch.history({verbose:true});let cw=new Array(),cb=new Array(),sw=0,sb=0;
  h.forEach(m=>{if(m.captured){if(m.color==='w'){cw.push(UNI.b[m.captured]);sw+=VAL[m.captured];}else{cb.push(UNI.w[m.captured]);sb+=VAL[m.captured];}}});
  const wt=cw.join('')+(sw>sb?` +${sw-sb}`:''),bt=cb.join('')+(sb>sw?` +${sb-sw}`:'');
  document.getElementById('bcap').textContent=flip?bt:wt;document.getElementById('tcap').textContent=flip?wt:bt;
  document.getElementById('sc0').disabled=!tot||ply===0;document.getElementById('scp').disabled=!tot||ply===0;
  document.getElementById('scn').disabled=!tot||ply===tot;document.getElementById('scl').disabled=!tot||ply===tot;
  const pfh=document.getElementById('pfh');pfh.classList.toggle('vis',!live&&tot>0);
  if(!live&&tot>0)document.getElementById('pfhl').textContent=`Move ${ply} of ${tot}`;
  const stp=document.getElementById('pgns'),sans=G.history();
  if(!sans.length){stp.textContent='Drag or tap a piece to move.';return;}
  stp.innerHTML='';
  sans.forEach((sn,i)=>{
    if(i%2===0){const n=document.createElement('span');n.textContent=`${i/2+1}.`;stp.appendChild(n);}
    const cp=document.createElement('span');cp.className='chip'+(i+1===ply?' ap':'');cp.textContent=sn;cp.onclick=()=>scTo(i+1);stp.appendChild(cp);
  });
  stp.querySelector('.ap')?.scrollIntoView({block:'nearest',inline:'center'});
}
(()=>{
  const bd=document.getElementById('chessboard'),gh=document.getElementById('ghost');
  bd.addEventListener('pointerdown',e=>{
    if(over)return;if(vPly!==null){scLive();return;}
    const sq=sqAt(e.clientX,e.clientY);if(!sq)return;
    if(e.button===2){clearPM();return;}
    const pc=G.get(sq),ac=mode==='pass'?G.turn():pCol;
    if(pc&&(pc.color===ac||(D.o.pm&&pc.color===pCol))){dFrom=sq;dMov=false;dX=e.clientX;dY=e.clientY;try{bd.setPointerCapture(e.pointerId);}catch(err){}}
    else if(sel)tryMv(sel,sq);
  });
  bd.addEventListener('pointermove',e=>{
    if(!dFrom)return;
    if(!dMov&&Math.hypot(e.clientX-dX,e.clientY-dY)>6){
      dMov=true;const pc=G.get(dFrom);
      if(pc){gh.textContent=UNI[pc.color][pc.type];gh.className=pc.color==='w'?'pw':'pb';gh.style.display='block';sel=dFrom;leg=G.turn()===pc.color?G.moves({square:dFrom,verbose:true}).map(m=>m.to):new Array();renderBoard();}
    }
    if(dMov){gh.style.left=e.clientX+'px';gh.style.top=e.clientY+'px';}
  });
  const endP=e=>{
    if(!dFrom)return;gh.style.display='none';const dp=sqAt(e.clientX,e.clientY);
    if(dMov){if(dp&&dp!==dFrom)tryMv(dFrom,dp);else{sel=null;leg=new Array();renderBoard();}}
    else{if(sel&&sel!==dFrom){if(!tryMv(sel,dFrom))tapSel(dFrom);}else if(sel===dFrom){sel=null;leg=new Array();renderBoard();}else tapSel(dFrom);}
    dFrom=null;dMov=false;
  };
  bd.addEventListener('pointerup',endP);
  bd.addEventListener('pointercancel',()=>{gh.style.display='none';dFrom=null;dMov=false;});
})();
function tapSel(sq){const pc=G.get(sq),ac=mode==='pass'?G.turn():pCol;if(pc&&(pc.color===ac||(D.o.pm&&pc.color===pCol))){sel=sq;leg=G.turn()===pc.color?G.moves({square:sq,verbose:true}).map(m=>m.to):new Array();}else{sel=null;leg=new Array();}renderBoard();}
function botMv(){
  if(over)return;
  const app=mv=>{
    if(over)return;
    let ex=typeof mv==='string'&&mv.length>=4?G.move({from:mv.slice(0,2),to:mv.slice(2,4),promotion:mv[4]||'q'}):(mv?G.move(mv):null);
    if(!ex){const fb=fbMove(G,bLvl);if(fb)ex=G.move(fb);}
    if(ex){vPly=null;lmv=ex;if(ex.color==='w')wT+=iSec;else bT+=iSec;tone(ex.captured?200:380,'sine',.07);renderBoard();updClk();saveG();if(!chkEnd()&&pmQ.length)setTimeout(runPM,70);}
  };
  if(sfR&&sfW){
    const sk={1:1,2:6,3:12,4:17,5:20}[bLvl]||6,dp={1:2,2:5,3:8,4:11,5:14}[bLvl]||5;
    sfCb=app;sfW.postMessage(`setoption name Skill Level value ${sk}`);sfW.postMessage(`position fen ${G.fen()}`);sfW.postMessage(`go depth ${dp}`);
  }else app(fbMove(G,bLvl));
}
function chkEnd(){if(G.in_checkmate()){const w=G.turn()==='w'?'b':'w';endG(`Checkmate! ${w==='w'?'White':'Black'} Won`,mode==='pass'?'draw':(w===pCol?'win':'loss'));return true;}if(G.in_draw()||G.in_stalemate()){endG('Game Drawn','draw');return true;}return false;}
function endG(t,o='draw'){
  if(over)return;over=true;clearPM();if(tmr)clearInterval(tmr);tone(520,'sine',.2);
  const rk=bSec<=120?'bul':(bSec<=300?'bli':'rap');
  if(o==='win'){D.r[rk]+=8;D.s.w++;D.s.st++;}else if(o==='loss'){D.r[rk]=Math.max(400,D.r[rk]-8);D.s.l++;D.s.st=0;}else D.s.d++;
  D.sg=null;saveD();document.getElementById('revt').textContent=t;openM('m-rev');
}
function resignG(){if(!over)endG('You Resigned','loss');}
function drawG(){if(!over)endG('Draw Agreed','draw');}
function flipB(){flip=!flip;renderBoard();updClk();}
function openPgn(){const{ch}=getView();document.getElementById('ifen').value=ch.fen();document.getElementById('ipgn').value=G.pgn()||'*';document.getElementById('iimp').value='';document.getElementById('imsg').textContent='';openM('m-pgn');}
function copyF(id){const e=document.getElementById(id);e.select();try{document.execCommand('copy');}catch(x){}try{if(navigator.clipboard)navigator.clipboard.writeText(e.value).catch(()=>{});}catch(x){}document.getElementById('imsg').textContent='✓ Copied!';}
function impPF(){const r=document.getElementById('iimp').value.trim(),t=new Chess();if(!r||(!t.load(r)&&!t.load_pgn(r))){document.getElementById('imsg').textContent='Invalid FEN/PGN';return;}G=t;vPly=null;sel=null;leg=new Array();const h=G.history({verbose:true});lmv=h.length?h[h.length-1]:null;over=G.game_over();clearPM();saveG();closeM('m-pgn');goTab('board');updClk();}
/* BOARD EDITOR */
let edG=Array.from({length:8},()=>Array(8).fill(null)),edB='wQ',edT='w',edH=null;
function openEditor(){const c=G.board();for(let r=0;r<8;r++)for(let j=0;j<8;j++)edG[r][j]=c[r][j]?{c:c[r][j].color,t:c[r][j].type}:null;setEdT(G.turn());document.getElementById('ederr').textContent='';goTab('editor');}
function selBrush(b,el){edB=b;edH=null;document.querySelectorAll('.palb').forEach(x=>x.classList.remove('sel'));el.classList.add('sel');document.getElementById('edlbl').textContent='Tool: '+b;}
function setEdT(t){edT=t;document.getElementById('edtw').classList.toggle('act',t==='w');document.getElementById('edtb').classList.toggle('act',t==='b');}
function edPre(tp){const r=new Chess();if(tp==='clear')r.clear();const b=r.board();for(let i=0;i<8;i++)for(let j=0;j<8;j++)edG[i][j]=b[i][j]?{c:b[i][j].color,t:b[i][j].type}:null;edH=null;renderEd();}
function renderEd(){
  const el=document.getElementById('edboard');el.innerHTML='';
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const p=edG[r][c],d=document.createElement('div');d.className='sq '+((r+c)%2===0?'l':'d');
    if(edH&&edH.r===r&&edH.c===c)d.classList.add('sel');
    if(p){const s=document.createElement('span');s.className=p.c==='w'?'pw':'pb';s.textContent=UNI[p.c][p.t];d.appendChild(s);}
    d.onclick=()=>{
      document.getElementById('ederr').textContent='';
      if(edB==='erase')edG[r][c]=null;
      else if(edB==='hand'){if(!edH){if(edG[r][c])edH={r,c};}else{if(edH.r!==r||edH.c!==c){edG[r][c]=edG[edH.r][edH.c];edG[edH.r][edH.c]=null;}edH=null;}}
      else{const cl=edB[0],ty=edB[1].toLowerCase();if(edG[r][c]&&edG[r][c].c===cl&&edG[r][c].t===ty)edG[r][c]=null;else{if(ty==='k')for(let i=0;i<8;i++)for(let j=0;j<8;j++)if(edG[i][j]?.c===cl&&edG[i][j]?.t==='k')edG[i][j]=null;edG[r][c]={c:cl,t:ty};}}
      tone(360,'sine',.04);renderEd();
    };
    el.appendChild(d);
  }
}
function playEd(pm){
  const rows=new Array();let wk=0,bk=0;
  for(let r=0;r<8;r++){let em=0,rs='';for(let c=0;c<8;c++){const p=edG[r][c];if(!p)em++;else{if(em){rs+=em;em=0;}const ch=p.c==='w'?p.t.toUpperCase():p.t.toLowerCase();if(ch==='K')wk++;if(ch==='k')bk++;rs+=ch;}}if(em)rs+=em;rows.push(rs);}
  if(wk!==1||bk!==1){document.getElementById('ederr').textContent='Need 1 White King & 1 Black King';return;}
  const fen=`${rows.join('/')} ${edT} - - 0 1`,v=new Chess();
  if(!v.load(fen)){document.getElementById('ederr').textContent='Illegal position';return;}
  mode=pm;pCol=edT;launch(fen);
}
/* PUZZLES */
const PZS=[
  {f:'6k1/5ppp/8/8/8/8/1Q3PPP/4R1K1 w - - 0 1',a:'e1',b:'e8',p:'Back-Rank Mate',h:'Rook e1 to e8'},
  {f:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',a:'h5',b:'f7',p:'Scholar Mate',h:'Queen to f7'},
  {f:'4k3/8/8/3n4/8/2N5/8/4K3 w - - 0 1',a:'c3',b:'d5',p:'Win Material',h:'Knight takes d5'}
];
let pi=0,pg=new Chess(PZS[0].f),ps=null;
function renderPuz(){
  document.getElementById('pprm').textContent=PZS[pi].p;const el=document.getElementById('pboard');el.innerHTML='';const st=pg.board();
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const sq=FL[c]+(8-r),pc=st[r][c],d=document.createElement('div');d.className='sq '+((r+c)%2===0?'l':'d')+(ps===sq?' sel':'');
    if(pc){const s=document.createElement('span');s.className=pc.color==='w'?'pw':'pb';s.textContent=UNI[pc.color][pc.type];d.appendChild(s);}
    d.onclick=()=>{
      const pd=PZS[pi];
      if(ps){if(ps===pd.a&&sq===pd.b){pg.move({from:ps,to:sq,promotion:'q'});ps=null;tone(600,'sine',.14);document.getElementById('pfb').textContent='✅ Solved (+12)';D.r.puz+=12;D.s.sv++;saveD();renderPuz();return;}ps=null;document.getElementById('pfb').textContent='❌ Try again';renderPuz();return;}
      if(pg.get(sq)?.color==='w'){ps=sq;renderPuz();}
    };
    el.appendChild(d);
  }
}
function hintP(){document.getElementById('pfb').textContent='💡 '+PZS[pi].h;}
function nextP(){pi=(pi+1)%PZS.length;pg=new Chess(PZS[pi].f);ps=null;document.getElementById('pfb').textContent='Tap piece';renderPuz();}
"""

head = tag(
    "head",
    "",
    tag("meta", 'charset="UTF-8"')
    + tag(
        "meta",
        'name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"',
    )
    + tag("title", "", "Fire Chess")
    + tag("script", 'src="chess.min.js"')
    + tag("style", "", css),
)

topBar = tag(
    "header",
    'class="top"',
    tag(
        "div",
        'class="pill-u"',
        tag("div", 'class="ava"', "GM")
        + tag(
            "div",
            "",
            tag("div", "", "GrandmasterAlex")
            + tag(
                "div",
                'id="helo" style="font-size:10px;color:var(--mut)"',
                "Rapid 1850",
            ),
        ),
    )
    + tag(
        "div",
        'style="display:flex;align-items:center;gap:4px"',
        tag("span", 'id="sfb" class="bdg"', "Local AI")
        + tag("button", 'class="ibtn" onclick="openEditor()"', "✏️")
        + tag("button", 'class="ibtn" onclick="openM(\'m-set\')"', "⚙️"),
    ),
)

scrHome = tag(
    "section",
    'id="screen-home" class="scr act"',
    tag(
        "div",
        'class="crd"',
        tag(
            "div",
            'class="cttl"',
            tag("span", "", "Quick Match") + tag("span", "", "⚡ Local AI"),
        )
        + tag(
            "button",
            'class="btnp" onclick="startPre(600,0)"',
            "▶ Play Rapid • 10m",
        )
        + tag(
            "div",
            'class="g4" style="margin-top:8px"',
            tag(
                "div",
                'class="tcb" onclick="startPre(60,0)"',
                tag("strong", "", "1+0") + tag("span", "", "Bullet"),
            )
            + tag(
                "div",
                'class="tcb" onclick="startPre(180,2)"',
                tag("strong", "", "3+2") + tag("span", "", "Blitz"),
            )
            + tag(
                "div",
                'class="tcb sel" onclick="startPre(600,0)"',
                tag("strong", "", "10+0") + tag("span", "", "Rapid"),
            )
            + tag(
                "div",
                'class="tcb" onclick="goTab(\'play\')"',
                tag("strong", "", "More") + tag("span", "", "Custom"),
            ),
        ),
    )
    + tag(
        "div",
        'id="rcard" class="crd" style="display:none;border-color:var(--blu)"',
        tag(
            "div",
            'class="cttl"',
            tag("span", 'style="color:var(--blu)"', "● Saved Game")
            + tag("span", "", "Auto"),
        )
        + tag(
            "div",
            'style="display:flex;justify-content:space-between;align-items:center"',
            tag("span", 'id="rtxt" style="font-size:12px"', "Move 1")
            + tag(
                "button",
                'class="btns" onclick="goTab(\'board\')"',
                "Resume ▶",
            ),
        ),
    )
    + tag(
        "div",
        'class="crd"',
        tag(
            "div",
            'class="cttl"',
            tag("span", "", "Puzzles & Editor")
            + tag("span", 'id="hpuz" style="color:var(--gld)"', "1945"),
        )
        + tag(
            "div",
            'class="g2"',
            tag(
                "button",
                'class="btns" onclick="goTab(\'puzzles\')"',
                "🧩 Daily Puzzle",
            )
            + tag(
                "button",
                'class="btns" onclick="openEditor()"',
                "✏️ Board Editor",
            ),
        ),
    )
    + tag(
        "div",
        'class="crd"',
        tag(
            "div",
            'class="cttl"',
            tag("span", "", "Stats")
            + tag("span", 'id="hstr" style="color:var(--acc)"', "🔥 3 Streak"),
        )
        + tag(
            "div",
            'class="g2"',
            tag(
                "div",
                'class="tcb"',
                tag("strong", 'id="hrec"', "6W-3L-1D")
                + tag("span", "", "Record"),
            )
            + tag(
                "div",
                'class="tcb"',
                tag("strong", 'id="hsol"', "14 Solved")
                + tag("span", "", "Puzzles"),
            ),
        ),
    ),
)

scrPlay = tag(
    "section",
    'id="screen-play" class="scr"',
    tag(
        "div",
        'class="seg"',
        tag(
            "button",
            'class="sbtn act" onclick="setMode(\'bot\',this)"',
            "vs AI",
        )
        + tag(
            "button",
            'class="sbtn" onclick="setMode(\'online\',this)"',
            "Online",
        )
        + tag(
            "button",
            'class="sbtn" onclick="setMode(\'pass\',this)"',
            "Pass&Play",
        ),
    )
    + tag(
        "div",
        'class="crd"',
        tag("div", 'class="cttl"', "Time Control")
        + tag(
            "div",
            'id="tcg" class="g2"',
            tag(
                "div",
                'class="tcb" onclick="setTC(60,0,this)"',
                tag("strong", "", "⚡ 1+0") + tag("span", "", "Bullet"),
            )
            + tag(
                "div",
                'class="tcb" onclick="setTC(180,2,this)"',
                tag("strong", "", "🔥 3+2") + tag("span", "", "Blitz"),
            )
            + tag(
                "div",
                'class="tcb sel" onclick="setTC(600,0,this)"',
                tag("strong", "", "⏱️ 10+0") + tag("span", "", "Rapid"),
            )
            + tag(
                "div",
                'class="tcb" onclick="setTC(1800,0,this)"',
                tag("strong", "", "🏛️ 30+0") + tag("span", "", "Classical"),
            ),
        ),
    )
    + tag(
        "div",
        'id="bcard" class="crd"',
        tag(
            "div",
            'class="cttl"',
            tag("span", "", "AI Strength") + tag("span", 'id="blbl"', "Lvl 2"),
        )
        + tag(
            "div",
            'class="prow"',
            tag(
                "button",
                'class="pil" onclick="setLvl(1,\'Lvl 1\',this)"',
                "Lvl 1",
            )
            + tag(
                "button",
                'class="pil act" onclick="setLvl(2,\'Lvl 2\',this)"',
                "Lvl 2",
            )
            + tag(
                "button",
                'class="pil" onclick="setLvl(3,\'Lvl 3\',this)"',
                "Lvl 3",
            )
            + tag(
                "button",
                'class="pil" onclick="setLvl(4,\'Lvl 4\',this)"',
                "Lvl 4",
            )
            + tag(
                "button",
                'class="pil" onclick="setLvl(5,\'Max\',this)"',
                "Max",
            ),
        ),
    )
    + tag(
        "div",
        'class="crd"',
        tag("div", 'class="cttl"', "Play As")
        + tag(
            "div",
            'class="seg"',
            tag(
                "button",
                'class="sbtn act" onclick="setCol(\'w\',this)"',
                "♔ White",
            )
            + tag(
                "button",
                'class="sbtn" onclick="setCol(\'b\',this)"',
                "♚ Black",
            ),
        ),
    )
    + tag("button", 'class="btnp" onclick="launch()"', "▶ Start Game"),
)

scrBoard = tag(
    "section",
    'id="screen-board" class="scr"',
    tag(
        "div",
        'class="pstrip"',
        tag(
            "div",
            'class="pill-u"',
            tag("div", 'class="ava" style="background:#374151"', "AI")
            + tag(
                "div",
                "",
                tag("div", 'id="tname"', "Local AI")
                + tag(
                    "div",
                    'id="tcap" style="font-size:11px;color:var(--mut)"',
                    "",
                ),
            ),
        )
        + tag("div", 'id="tclk" class="clk"', "10:00"),
    )
    + tag(
        "div",
        'class="bcont"',
        tag(
            "div",
            'id="evbox" class="evout"',
            tag("span", 'id="evtxt" class="evlbl"', "0.0")
            + tag("div", 'id="evfill" class="evfill"', ""),
        )
        + tag("div", 'id="chessboard" class="bwrap"', ""),
    )
    + tag(
        "div",
        'class="pstrip"',
        tag(
            "div",
            'class="pill-u"',
            tag("div", 'class="ava"', "GM")
            + tag(
                "div",
                "",
                tag("div", 'id="bname"', "GrandmasterAlex")
                + tag(
                    "div",
                    'id="bcap" style="font-size:11px;color:var(--mut)"',
                    "",
                ),
            ),
        )
        + tag("div", 'id="bclk" class="clk act"', "10:00"),
    )
    + tag(
        "div",
        'id="pfh"',
        tag("span", 'id="pfhl"', "Move 1")
        + tag(
            "button",
            'class="btns" style="background:var(--acc);color:#000;padding:4px 8px;font-size:11px" onclick="playFromHere()"',
            "🌿 Play from Here",
        ),
    )
    + tag(
        "div",
        'class="pgnr"',
        tag(
            "div",
            'style="display:flex;gap:2px"',
            tag("button", 'id="sc0" class="sbtn2" onclick="scTo(0)"', "|&lt;")
            + tag(
                "button", 'id="scp" class="sbtn2" onclick="scStep(-1)"', "&lt;"
            )
            + tag(
                "button", 'id="scn" class="sbtn2" onclick="scStep(1)"', "&gt;"
            )
            + tag("button", 'id="scl" class="sbtn2" onclick="scLive()"', "&gt;|"),
        )
        + tag("div", 'id="pgns" class="pgns"', "Tap or drag piece")
        + tag(
            "button", 'id="pmclr" class="pmp" onclick="clearPM()"', "✕ PM"
        ),
    )
    + tag(
        "div",
        'class="bctrls"',
        tag("button", 'class="cbtn" onclick="resignG()"', "🏳️Resign")
        + tag("button", 'class="cbtn" onclick="drawG()"', "½Draw")
        + tag("button", 'class="cbtn" onclick="flipB()"', "⇅Flip")
        + tag("button", 'class="cbtn" onclick="openEditor()"', "✏️Edit")
        + tag("button", 'class="cbtn" onclick="openPgn()"', "📋PGN")
        + tag("button", 'class="cbtn" onclick="openM(\'m-rev\')"', "📊Stats"),
    )
    + tag(
        "div",
        'id="promo"',
        tag(
            "div",
            'class="pcard"',
            tag("strong", "", "Promote To")
            + tag("div", 'id="pgrid" class="pgrid"', "")
            + tag(
                "button",
                'class="btns" style="width:100%;margin-top:8px" onclick="cancelPro()"',
                "Cancel",
            ),
        ),
    ),
)

scrPuz = tag(
    "section",
    'id="screen-puzzles" class="scr"',
    tag(
        "div",
        'class="crd"',
        tag(
            "div",
            'class="cttl"',
            tag("span", 'id="pprm"', "Puzzle")
            + tag("span", 'id="pelo" style="color:var(--gld)"', "1945"),
        )
        + tag(
            "div",
            'id="pboard" class="bwrap" style="max-height:300px;max-width:300px;margin:0 auto"',
            "",
        )
        + tag(
            "div",
            'id="pfb" style="text-align:center;font-size:12px;margin-top:6px"',
            "Tap piece",
        )
        + tag(
            "div",
            'class="g2" style="margin-top:8px"',
            tag("button", 'class="btns" onclick="hintP()"', "💡 Hint")
            + tag("button", 'class="btns" onclick="nextP()"', "Next ➔"),
        ),
    ),
)

scrProf = tag(
    "section",
    'id="screen-profile" class="scr"',
    tag(
        "div",
        'class="crd"',
        tag("div", 'class="cttl"', "Saved Ratings")
        + tag(
            "div",
            'class="g2"',
            tag(
                "div",
                'class="tcb"',
                tag("strong", 'id="pbul"', "⚡ 1720")
                + tag("span", "", "Bullet"),
            )
            + tag(
                "div",
                'class="tcb"',
                tag("strong", 'id="pbli"', "🔥 1845")
                + tag("span", "", "Blitz"),
            )
            + tag(
                "div",
                'class="tcb"',
                tag("strong", 'id="prap"', "⏱️ 1850")
                + tag("span", "", "Rapid"),
            )
            + tag(
                "div",
                'class="tcb"',
                tag("strong", 'id="ppuz"', "🧩 1945")
                + tag("span", "", "Puzzles"),
            ),
        ),
    )
    + tag(
        "button",
        'class="btns" onclick="openEditor()"',
        "✏️ Custom Board Editor",
    )
    + tag(
        "button",
        'class="btns" onclick="openM(\'m-set\')"',
        "🎨 Themes & Settings",
    ),
)

palW = "".join(
    tag(
        "button",
        f'class="palb{" sel" if p == "wQ" else ""} pw" onclick="selBrush(\'{p}\',this)"',
        u,
    )
    for p, u in [
        ("wQ", "♕"),
        ("wR", "♖"),
        ("wB", "♗"),
        ("wN", "♘"),
        ("wP", "♙"),
        ("wK", "♔"),
    ]
) + tag(
    "button", 'class="palb" onclick="selBrush(\'erase\',this)"', "🗑️"
)

palB = "".join(
    tag(
        "button",
        f'class="palb pb" onclick="selBrush(\'{p}\',this)"',
        u,
    )
    for p, u in [
        ("bQ", "♛"),
        ("bR", "♜"),
        ("bB", "♝"),
        ("bN", "♞"),
        ("bP", "♟"),
        ("bK", "♚"),
    ]
) + tag(
    "button", 'class="palb" onclick="selBrush(\'hand\',this)"', "✋"
)

scrEd = tag(
    "section",
    'id="screen-editor" class="scr"',
    tag(
        "div",
        'class="crd" style="padding:10px"',
        tag(
            "div",
            'class="cttl"',
            tag("span", "", "✏️ Board Editor")
            + tag("span", 'id="edlbl"', "Tool: wQ"),
        )
        + tag(
            "div",
            'id="edboard" class="bwrap" style="max-height:300px;max-width:300px;margin:0 auto"',
            "",
        )
        + tag(
            "div",
            'id="ederr" style="color:var(--red);font-size:11px;text-align:center;min-height:15px;margin-top:4px"',
            "",
        )
        + tag("div", 'class="palr" style="margin-top:4px"', palW)
        + tag("div", 'class="palr" style="margin-top:4px"', palB)
        + tag(
            "div",
            'class="g2" style="margin-top:8px"',
            tag(
                "div",
                'class="seg"',
                tag(
                    "button",
                    'id="edtw" class="sbtn act" onclick="setEdT(\'w\')"',
                    "White",
                )
                + tag(
                    "button",
                    'id="edtb" class="sbtn" onclick="setEdT(\'b\')"',
                    "Black",
                ),
            )
            + tag(
                "div",
                'class="g2" style="gap:4px"',
                tag(
                    "button",
                    'class="btns" style="padding:6px" onclick="edPre(\'start\')"',
                    "Start",
                )
                + tag(
                    "button",
                    'class="btns" style="padding:6px" onclick="edPre(\'clear\')"',
                    "Clear",
                ),
            ),
        )
        + tag(
            "div",
            'class="g2" style="margin-top:8px"',
            tag(
                "button",
                'class="btnp" style="padding:8px;font-size:13px" onclick="playEd(\'bot\')"',
                "▶ vs AI",
            )
            + tag(
                "button",
                'class="btns" onclick="playEd(\'pass\')"',
                "👥 Local",
            ),
        ),
    ),
)

nav = tag(
    "nav",
    'class="bnav"',
    tag(
        "button",
        'class="nitem act" data-t="home" onclick="goTab(\'home\')"',
        tag("span", "", "🏠") + "Home",
    )
    + tag(
        "button",
        'class="nitem" data-t="play" onclick="goTab(\'play\')"',
        tag("span", "", "♟️") + "Play",
    )
    + tag(
        "button",
        'class="nitem" data-t="puzzles" onclick="goTab(\'puzzles\')"',
        tag("span", "", "🧩") + "Puzzles",
    )
    + tag(
        "button",
        'class="nitem" data-t="editor" onclick="goTab(\'editor\')"',
        tag("span", "", "✏️") + "Editor",
    )
    + tag(
        "button",
        'class="nitem" data-t="profile" onclick="goTab(\'profile\')"',
        tag("span", "", "👤") + "Profile",
    ),
)

modals = (
    tag(
        "div",
        'id="m-rev" class="mbg"',
        tag(
            "div",
            'class="msht"',
            tag(
                "div",
                'style="display:flex;justify-content:space-between"',
                tag("strong", 'id="revt"', "Game Over")
                + tag("button", 'class="ibtn" onclick="closeM(\'m-rev\')"', "✕"),
            )
            + tag(
                "div",
                'class="g2"',
                tag(
                    "button",
                    'class="btns" onclick="closeM(\'m-rev\');openPgn()"',
                    "📋 PGN/FEN",
                )
                + tag(
                    "button",
                    'class="btnp" style="padding:9px" onclick="closeM(\'m-rev\');launch()"',
                    "Rematch",
                ),
            ),
        ),
    )
    + tag(
        "div",
        'id="m-pgn" class="mbg"',
        tag(
            "div",
            'class="msht"',
            tag(
                "div",
                'style="display:flex;justify-content:space-between"',
                tag("strong", "", "📋 PGN & FEN")
                + tag("button", 'class="ibtn" onclick="closeM(\'m-pgn\')"', "✕"),
            )
            + tag(
                "button",
                'class="pil act" onclick="copyF(\'ifen\')"',
                "Copy FEN",
            )
            + tag("textarea", 'id="ifen" class="iob" rows="2"', "")
            + tag(
                "button",
                'class="pil act" onclick="copyF(\'ipgn\')"',
                "Copy PGN",
            )
            + tag("textarea", 'id="ipgn" class="iob" rows="3"', "")
            + tag(
                "textarea",
                'id="iimp" class="iob" rows="2" placeholder="Paste FEN or PGN..."',
                "",
            )
            + tag(
                "div", 'id="imsg" style="font-size:11px;color:var(--acc)"', ""
            )
            + tag(
                "button",
                'class="btnp" style="padding:9px" onclick="impPF()"',
                "Load Position",
            ),
        ),
    )
    + tag(
        "div",
        'id="m-set" class="mbg"',
        tag(
            "div",
            'class="msht"',
            tag(
                "div",
                'style="display:flex;justify-content:space-between"',
                tag("strong", "", "Settings")
                + tag("button", 'class="ibtn" onclick="closeM(\'m-set\')"', "✕"),
            )
            + tag(
                "div",
                'id="tgrid" class="g4"',
                tag(
                    "div",
                    'class="tcb sel" data-t="green" onclick="setTh(\'green\')"',
                    tag("strong", "", "Green"),
                )
                + tag(
                    "div",
                    'class="tcb" data-t="wood" onclick="setTh(\'wood\')"',
                    tag("strong", "", "Wood"),
                )
                + tag(
                    "div",
                    'class="tcb" data-t="ice" onclick="setTh(\'ice\')"',
                    tag("strong", "", "Ice"),
                )
                + tag(
                    "div",
                    'class="tcb" data-t="slate" onclick="setTh(\'slate\')"',
                    tag("strong", "", "Slate"),
                ),
            )
            + tag(
                "div",
                'class="trow"',
                tag("span", "", "Auto-Queen")
                + tag("input", 'type="checkbox" id="oaq" onchange="saveO()"'),
            )
            + tag(
                "div",
                'class="trow"',
                tag("span", "", "Unlimited Premoves")
                + tag(
                    "input",
                    'type="checkbox" id="opm" checked onchange="saveO()"',
                ),
            )
            + tag(
                "div",
                'class="trow"',
                tag("span", "", "Eval Bar")
                + tag(
                    "input",
                    'type="checkbox" id="oev" checked onchange="saveO()"',
                ),
            )
            + tag(
                "div",
                'class="trow"',
                tag("span", "", "Legal Dots")
                + tag(
                    "input",
                    'type="checkbox" id="odt" checked onchange="saveO()"',
                ),
            )
            + tag(
                "div",
                'class="trow"',
                tag("span", "", "Sound Effects")
                + tag(
                    "input",
                    'type="checkbox" id="osd" checked onchange="saveO()"',
                ),
            )
            + tag(
                "button",
                'class="btns" style="color:var(--red)" onclick="resetD()"',
                "Reset Data",
            )
            + tag(
                "button", 'class="btnp" onclick="closeM(\'m-set\')"', "Done"
            ),
        ),
    )
)

boot = """
applyO();updUI();initSF();
if(D.sg&&!D.sg.over){
  const l=new Chess();
  if((D.sg.pgn&&l.load_pgn(D.sg.pgn))||(D.sg.fen&&l.load(D.sg.fen))){
    G=l;wT=D.sg.wT;bT=D.sg.bT;bSec=D.sg.bSec;iSec=D.sg.iSec;pCol=D.sg.pCol;mode=D.sg.mode;bLvl=D.sg.bLvl;flip=(pCol==='b');
    const h=G.history({verbose:true});lmv=h.length?h[h.length-1]:null;
    updNames();updClk();startTmr();
  }
}
renderBoard();renderPuz();renderEd();
"""

body = tag(
    "body",
    "",
    tag("div", 'id="ghost"', "")
    + tag(
        "div",
        'id="app"',
        topBar
        + scrHome
        + scrPlay
        + scrBoard
        + scrPuz
        + scrProf
        + scrEd
        + nav
        + modals,
    )
    + tag("script", "", js + boot),
)

html = "<!DOCTYPE html>\n" + tag("html", 'lang="en"', head + body)

out_path = Path(__file__).resolve().parent.parent / "app" / "src" / "main" / "assets" / "index.html"
out_path.parent.mkdir(parents=True, exist_ok=True)
out_path.write_text(html, encoding="utf-8")
print(f"SUCCESS! Built {out_path} ({len(html)} bytes)")
