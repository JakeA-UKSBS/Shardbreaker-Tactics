/* Movement reach, heal targets, and the pan/zoom camera */
/* ================= MAP LOGIC ================= */
/* ankle-deep water: a unit that starts its turn in it has 1 less Move (fliers and swamp creatures ignore it) */
function slowOf(u){const C=CLS[u.cls];return ter(u.x,u.y).slow&&!C.fly&&!C.wade&&!C.phase?1:0}
function reach(u){
  if(hasSt(u,'root'))return new Set([key(u.x,u.y)]);
  const dist={[key(u.x,u.y)]:0},q=[[u.x,u.y]];
  while(q.length){
    q.sort((a,b)=>dist[key(...a)]-dist[key(...b)]);const[x,y]=q.shift(),d=dist[key(x,y)];
    for(const[dx,dy]of DIRS){const nx=x+dx,ny=y+dy,sz=u.sz||1;if(nx<0||ny<0||nx+sz>MW||ny+sz>MH||!canStep(u,x,y,nx,ny))continue;
      const cs=cellsOf(nx,ny,sz),nd=d+Math.max(...cs.map(([cx,cy])=>mcost(u,cx,cy)));if(nd>u.mov+relicMov(u)+gearOf(u).mov+(has(u,'fleetFoot')?2:0)+(has(u,'outrider')?1:0)-slowOf(u)-stMov(u)+(hasSt(u,'quickened')?1:0))continue;if(!has(u,'slippery')&&cs.some(([cx,cy])=>{const o=unitAt(cx,cy);return o&&o!==u&&hostile(o,u)}))continue;
      const k=key(nx,ny);if(dist[k]===undefined||nd<dist[k]){dist[k]=nd;q.push([nx,ny])}}
  }
  const s=new Set();for(const k in dist){const[x,y]=k.split(',').map(Number);if(cellsOf(x,y,u.sz).every(([cx,cy])=>{const o=unitAt(cx,cy);return!o||o===u}))s.add(k)}return s;
}
function fringeOf(u,ms){
  const f=new Set(),r0=minRange(u),r1=maxRange(u);if(!r1)return f;
  const sz=u.sz||1;for(const k of ms){const[x,y]=k.split(',').map(Number);for(let dy=-r1;dy<=r1+sz-1;dy++)for(let dx=-r1;dx<=r1+sz-1;dx++){const nx=x+dx,ny=y+dy,d=man({x,y,sz},{x:nx,y:ny});if(d<r0||d>r1||nx<0||ny<0||nx>=MW||ny>=MH||!hitsFrom(u,x,y,nx,ny,d))continue;const kk=key(nx,ny);if(!ms.has(kk))f.add(kk)}}
  return f;
}
/* can u, standing on (x,y), hit or heal (nx,ny) at distance d? (bows get their height bonus) */
function hitsFrom(u,x,y,nx,ny,d){return u.items.some(it=>{const w=IT[it.k];if(it.d&&u.team==='e')return false;/* a carried drop */if(!(isWpn(it.k)||w.t==='spirit')||!canUse(u,it.k))return false;return d>=w.r[0]&&d<=w.r[1]+rngBonus(w,{x,y},{x:nx,y:ny})+eagle(u,w)})}
const atkTargets=u=>state.units.filter(o=>o.hp>0&&hostile(o,u)&&!(u.team==='p'&&unseen(o))&&wpnsAt(u,man(u,o),o).length);/* nothing in the dark (the Glowing Grotto) */
function spiritFor(u,o){const d=man(u,o);return u.items.findIndex(it=>IT[it.k].t==='spirit'&&canUse(u,it.k)&&it.u>0&&d>=IT[it.k].r[0]&&d<=IT[it.k].r[1])}
function healTargets(u){if(staffIdx(u)<0)return[];return state.units.filter(o=>o.hp>0&&o.team===u.team&&o!==u&&o.hp<o.maxhp&&spiritFor(u,o)>=0)}

/* ================= ISOMETRIC PROJECTION ================= */
/* Tiles are drawn as diamonds TW wide and TH tall; each height level lifts a tile HS px. BW/BH/OX/OY are set in buildBoard(). */
const TW=68,TH=34,HS=16;let BW=0,BH=0,OX=0,OY=0;
/* walls and other solid blocks stand taller than the ground they're on (looks only: they can't be entered) */
function vhOf(x,y){const t=ter(x,y),h=hOf(x,y);if(t.c<99||PROPS[t.k]||['water','mud','lava'].includes(t.k))return h;return h+(['wall','crackwall','ruin','cavewall'].includes(t.k)?2:1)}
/* top corner of a tile's top face at height h */
const tileTop=(x,y,h)=>({x:OX+(x-y)*TW/2,y:OY+(x+y)*TH/2-h*HS});
const hOfU=(x,y,sz)=>Math.max(...cellsOf(x,y,sz||1).map(([cx,cy])=>hOf(cx,cy)));
/* where a unit's feet go: the middle of its footprint's top face */
function scrC(x,y,sz){sz=sz||1;return{x:OX+(x-y)*TW/2,y:OY+(x+y+sz)*TH/2-hOfU(x,y,sz)*HS}}
/* a unit's sprite box on the board */
function uBox(o){const c=scrC(o.x,o.y,o.sz),w=(o.sz||1)*T;return{l:c.x-w/2,t:c.y-w+6,w,h:w}}
/* painter's order: further back first. A unit draws over the row in front of it unless that row is taller */
/* depth order: tile faces (x+y)*4+1, props +3, units +4, or +6 when nothing in front is taller. A unit stands in front of
   its own tile's tree but behind the trees a row nearer the camera */
function unitZ(u){const sz=u.sz||1,d=u.x+u.y+(sz-1)*2,h=hOfU(u.x,u.y,sz);let z=d*4+4;
  if(sz===1&&[[u.x+1,u.y],[u.x,u.y+1],[u.x+1,u.y+1]].every(([x,y])=>x>=MW||y>=MH||vhOf(x,y)<=h))z+=2;return z}
/* board px -> the tile under it: units first, then top faces (the front-most one), and only then side faces.
   Top faces win over the cliff in front of them, so a ledge half-hidden behind a taller block can still be tapped. */
function pickAt(cx,cy){const b=vb(),px=(cx-b.l-cam.x)/cam.s,py=(cy-b.t-cam.y)/cam.s;
  /* targeting: a cell you can pick wins over anything in front of it: first a target's own sprite, then a highlighted tile's top */
  const cs=typeof targetCells==='function'&&targetCells();
  if(cs){for(const u of state.units.filter(u=>u.hp>0&&cellsOf(u.x,u.y,u.sz||1).some(c=>cs.has(key(...c)))).sort((a,b)=>unitZ(b)-unitZ(a))){const r=uBox(u);if(px>=r.l+r.w*.25&&px<=r.l+r.w*.75&&py>=r.t+r.h*.2&&py<=r.t+r.h-4)return[u.x,u.y]}
    let best=null,bd=-1;for(const k of cs){const[x,y]=k.split(',').map(Number);if(ter(x,y).v)continue;const p=tileTop(x,y,vhOf(x,y)),dx=Math.abs(px-p.x);if(dx>TW/2)continue;const e=dx/(TW/2)*TH/2;if(py>=p.y+e&&py<=p.y+TH-e&&x+y>bd){best=[x,y];bd=x+y}}
    if(best)return best}
  const us=state.units.filter(u=>u.hp>0).sort((a,b)=>unitZ(b)-unitZ(a));
  for(const u of us){const r=uBox(u);if(px>=r.l+r.w*.25&&px<=r.l+r.w*.75&&py>=r.t+r.h*.2&&py<=r.t+r.h-4)return[u.x,u.y]}
  let top=null,td=-1,side=null,sd=-1;
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){if(ter(x,y).v)continue;const d=x+y;
    const vh=vhOf(x,y),p=tileTop(x,y,vh),dx=Math.abs(px-p.x);if(dx>TW/2)continue;const e=dx/(TW/2)*TH/2;
    if(py>=p.y+e&&py<=p.y+TH-e){if(d>td){top=[x,y];td=d}}
    else if(py>p.y+TH-e&&py<=p.y+TH-e+(vh+1)*HS&&d>sd){side=[x,y];sd=d}}
  return top||side}

/* ================= CAMERA ================= */
let cam={x:0,y:0,s:1};
function vb(){const r=vp.getBoundingClientRect();return{w:r.width,h:r.height,l:r.left,t:r.top,bw:BW,bh:BH}}
function fitS(){const b=vb();return Math.min(b.w/b.bw,b.h/b.bh)}
function minS(){return Math.min(fitS(),1)}
function clampCam(){const b=vb();cam.s=clamp(cam.s,minS(),2.2);const sw=b.bw*cam.s,sh=b.bh*cam.s;cam.x=sw<=b.w?(b.w-sw)/2:clamp(cam.x,b.w-sw,0);cam.y=sh<=b.h?(b.h-sh)/2:clamp(cam.y,b.h-sh,0)}
function applyCam(anim){clampCam();boardEl.style.transition=anim?'transform .35s ease':'none';boardEl.style.transform=`translate(${cam.x}px,${cam.y}px) scale(${cam.s})`}
function centerOn(x,y,anim){const b=vb(),c=scrC(x,y);cam.x=b.w/2-c.x*cam.s;cam.y=b.h/2-(c.y-20)*cam.s;applyCam(anim)}
function ensureVisible(x,y){const b=vb(),c=scrC(x,y),m=T*cam.s*1.2,px=cam.x+c.x*cam.s,py=cam.y+(c.y-20)*cam.s;if(px<m||px>b.w-m||py<m||py>b.h-m){centerOn(x,y,true);return true}return false}
function initCam(){const f=fitS();cam.s=f>=.75?f:1;const a=state.units[0];centerOn(a.x,a.y,false)}
const ptrs=new Map();let gest=null;
vp.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  try{vp.setPointerCapture(e.pointerId)}catch(_){}
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===1)gest={t:'tap',sx:e.clientX,sy:e.clientY,cx:cam.x,cy:cam.y};
  else if(ptrs.size===2){const[p,q]=[...ptrs.values()];gest={t:'pinch',d0:Math.hypot(p.x-q.x,p.y-q.y)||1,s0:cam.s,cx:cam.x,cy:cam.y,mx:(p.x+q.x)/2,my:(p.y+q.y)/2}}
});
vp.addEventListener('pointermove',e=>{
  if(!ptrs.has(e.pointerId)||!gest)return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(gest.t==='tap'&&Math.hypot(e.clientX-gest.sx,e.clientY-gest.sy)>9)gest.t='pan';
  if(gest.t==='pan'){cam.x=gest.cx+e.clientX-gest.sx;cam.y=gest.cy+e.clientY-gest.sy;applyCam()}
  else if(gest.t==='pinch'&&ptrs.size===2){const b=vb(),[p,q]=[...ptrs.values()],d=Math.hypot(p.x-q.x,p.y-q.y),mx=(p.x+q.x)/2-b.l,my=(p.y+q.y)/2-b.t,wx=(gest.mx-b.l-gest.cx)/gest.s0,wy=(gest.my-b.t-gest.cy)/gest.s0;cam.s=clamp(gest.s0*d/gest.d0,minS(),2.2);cam.x=mx-wx*cam.s;cam.y=my-wy*cam.s;applyCam()}
});
function ptrUp(e){
  if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);
  if(gest&&gest.t==='tap'&&ptrs.size===0&&e.type==='pointerup'){const p=pickAt(e.clientX,e.clientY);if(p)tap(...p)}
  if(ptrs.size===0)gest=null;else if(gest&&gest.t==='pinch'){const p=[...ptrs.values()][0];gest={t:'pan',sx:p.x,sy:p.y,cx:cam.x,cy:cam.y}}
}
vp.addEventListener('pointerup',ptrUp);vp.addEventListener('pointercancel',ptrUp);
vp.addEventListener('wheel',e=>{e.preventDefault();const b=vb(),mx=e.clientX-b.l,my=e.clientY-b.t,wx=(mx-cam.x)/cam.s,wy=(my-cam.y)/cam.s;cam.s=clamp(cam.s*(e.deltaY<0?1.12:.89),minS(),2.2);cam.x=mx-wx*cam.s;cam.y=my-wy*cam.s;applyCam()},{passive:false});
addEventListener('resize',()=>applyCam());
/* keyboard and mouse: Esc backs out; right-click backs out mid-action (after moving: undo the move), and inspects a unit when nothing is selected; E ends the turn */
function backOut(){if(busy||!modalEl.hidden||phase!=='player'||over)return;const sh=document.querySelector('.sheet');if(sh&&!sh.hidden)return;
  if(ui==='move'&&!byId(sel).canto)act('menu');else if(ui==='move'||ui==='menu')act('cancel');else if(ui==='aim')act('abil');else if(ui==='abil')act('menu');else if(ui==='confirm')act('back');else if(ui==='target')act('menu');else if(ui==='items')act('menu');else{clearSel();ui='idle';render()}}
document.addEventListener('keydown',e=>{if(e.key==='Escape')backOut();else if((e.key==='e'||e.key==='E')&&modalEl.hidden&&!busy)$('#btnEnd').click();else if((e.key==='c'||e.key==='C')&&!e.ctrlKey&&!e.metaKey)cycleUnit(e.shiftKey?-1:1)});
/* C: select the next of your units that hasn't acted (Shift+C goes back); if all have acted, any of them. Only between actions in your turn. */
function cycleUnit(d){if(!state||!modalEl.hidden||busy||over||phase!=='player')return;const cur=sel&&byId(sel);
  if(!(ui==='idle'||ui==='menu'&&cur&&origin&&cur.x===origin.x&&cur.y===origin.y))return;/* never mid-move: that would undo it */
  const mine=state.units.filter(u=>u.team==='p'&&u.hp>0&&!u.wall),ready=mine.filter(u=>!u.acted),list=ready.length?ready:mine;if(!list.length)return;
  const i=list.findIndex(u=>u.id===sel),u=list[((i<0?(d>0?-1:0):i)+d+list.length)%list.length];select(u);ensureVisible(u.x,u.y)}
vp.addEventListener('contextmenu',e=>{e.preventDefault();const p=pickAt(e.clientX,e.clientY),o=p&&unitAt(...p);
  if(ui==='idle'&&o&&o.hp>0&&modalEl.hidden&&!busy)openSheet(o);else backOut()});

