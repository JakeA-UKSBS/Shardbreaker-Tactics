/* bosses with health bars (the Crystal Heart): HP split into equal bars, each its own colour; the crystal starts blue, turns purple, and ends red on its last bar */
const BAR_COL=[null,'#ff4d5e','#b46cff','#bfe6ff'],BAR_HF=[null,'','hue-rotate(-80deg)','hue-rotate(-160deg) saturate(.6) brightness(1.25)'];
function barsOf(u){if(!u.bars)return null;const per=u.maxhp/u.bars,n=Math.max(0,Math.ceil(u.hp/per));return{n,frac:n?(u.hp-(n-1)*per)/per:0}}
/* Board rendering, unit cards and the unit sheet */
/* ================= RENDER ================= */

/* ==================================================================
   THE BOARD: tiles and unit elements
   ================================================================== */
const uEls={};
/* the final fight (Heart of the Blight): the title screen's red embers drift up behind the board */
function fightEmbers(){let e=vp.querySelector('.fembers');const on=!!(BATTLE&&BATTLE.biome==='heart');if(!on){if(e)e.remove();return}
  if(!e){e=document.createElement('div');e.className='tembers fembers';e.innerHTML=Array.from({length:34},(_,i)=>`<i class="${i%3?'':'sh'}" style="left:${(i*37+11)%100}%;animation-delay:${((i*0.73)%7).toFixed(2)}s;animation-duration:${(6+(i%6)*1.3).toFixed(1)}s;--dx:${(i%2?1:-1)*(10+(i*7)%40)}px"></i>`).join('');vp.prepend(e)}}
function buildBoard(){
  boardEl.innerHTML='';for(const id in uEls)delete uEls[id];fightEmbers();
  boardEl.style.background=MAP.some(r=>r.includes('~'))?'linear-gradient(#26304a,#56668c 55%,#8e9ab8)':'';
  /* isometric: each tile is its square art mapped onto a diamond (the top face), over a block of side faces down to the ground */
  const mx=Math.max(0,...MAP.flatMap((r,y)=>[...r].map((_,x)=>vhOf(x,y))));
  OX=MH*TW/2;OY=56+mx*HS;BW=(MW+MH)*TW/2;BH=OY+(MW+MH)*TH/2+HS+12;
  boardEl.classList.add('iso');boardEl.style.gridTemplateColumns='';boardEl.style.width=BW+'px';boardEl.style.height=BH+'px';
  /* features (trees, rocks, gems...) stand up as props (16b-terrain3d.js) on the map's usual ground */const gc={};for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const t=ter(x,y);if(t.c<99&&!OVER_T.includes(t.k)&&!PROPS[t.k]&&!['flagstone','bridge','stonebridge','path','log'].includes(t.k))/* a fort floor or a bridge isn't the ground trees grow on */gc[t.k]=(gc[t.k]||0)+1}const gk=Object.keys(gc).sort((a,b)=>gc[b]-gc[a])[0]||'plain';
  const firstOf={};
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){if(ter(x,y).v||hiddenAt(x,y))continue;/* void, or a side room not found yet *//* void: no tile */const t=document.createElement('div'),k0=ter(x,y).k;const vol=k0==='hill'&&BATTLE&&BATTLE.biome==='mountain',tk=k0==='hill'?(vol?'basalt':'stonebridge'):k0/* Rubble shows as Stone Bridge... */,ov=vol?'magmarubble':tk;/* ...except on the Volcanic Isle: the magma rubble rock on basalt */
    const fg=PROPS[ov]&&featGround(ov,x,y);t.className=fg?'tile t-'+fg.k:PROPS[ov]?'tile '+propGround(ov,gk):'tile t-'+tk;if(fg&&fg.v)t.style.backgroundImage=`url(${fg.v})`;t.dataset.k=key(x,y);{const th=TER[MAP[y][x]]&&TER[MAP[y][x]].thin;if(th)t.classList.add(th>1?'cracked':'thin')}/* Thin / Cracked Ice */
    if(!PROPS[ov]){const v=tileVariant(tk,x,y);if(v)t.style.backgroundImage=`url(${v})`}
    const vh=vhOf(x,y),p=tileTop(x,y,vh),z=(x+y)*4;
    Object.assign(t.style,{left:p.x+'px',top:p.y+'px',zIndex:z+1,transform:`matrix(${TW/2/T},${TH/2/T},${-TW/2/T},${TH/2/T},0,0)`});
    const D=(vh+1)*HS,sd=document.createElement('div'),sk=t.className.split(' ')[1];sd.className='blk';sd.dataset.t=sk;sd.dataset.k=key(x,y);
    Object.assign(sd.style,{left:p.x-TW/2+'px',top:p.y+'px',width:TW+'px',height:TH+D+'px',zIndex:z});
    sd.innerHTML=tk==='stonebridge'&&ART_PNG.has('tiles/stonebridge-side')?bridgeSides(x,y,vh,D):`<svg width="${TW}" height="${TH+D}"><polygon points="0,${TH/2} ${TW/2},${TH} ${TW/2},${TH+D} 0,${TH/2+D}" fill="var(--c)"/><polygon points="0,${TH/2} ${TW/2},${TH} ${TW/2},${TH+D} 0,${TH/2+D}" fill="#000" opacity=".3"/><polygon points="${TW/2},${TH} ${TW},${TH/2} ${TW},${TH/2+D} ${TW/2},${TH+D}" fill="var(--c)"/><polygon points="${TW/2},${TH} ${TW},${TH/2} ${TW},${TH/2+D} ${TW/2},${TH+D}" fill="#000" opacity=".5"/><path d="M0 ${TH/2}L${TW/2} ${TH}L${TW} ${TH/2}" stroke="#fff" stroke-opacity=".32" fill="none"/></svg>`;
    boardEl.appendChild(sd);boardEl.appendChild(t);firstOf[sk]=firstOf[sk]||t;if(PROPS[ov])placeProp(x,y,ov);else if(BATTLE&&BATTLE.stumps&&BATTLE.stumps.includes(key(x,y)))placeArt(x,y,'great-tree-stump',1,0);else if(itemAt(x,y))placeDecor(x,y);bubbleAt(x,y)}
  /* side faces take the average colour of their tile's art */
  for(const k in firstOf){const m=/url\("?(.*?)"?\)/.exec(getComputedStyle(firstOf[k]).backgroundImage);if(!m)continue;sideColor(m[1],c=>boardEl.querySelectorAll(`.blk[data-t="${k}"]`).forEach(e=>e.style.setProperty('--c',c)))}
}
/* ground variants: art/tiles/<kind>-2.png, -3... are mixed in with the main tile. A map with a v layer (MAPS.<id>.v=, painted
   in the map editor) says which one goes on each tile: 0 the main tile, 1 the first variant listed here, 2 the second...
   Maps without one get the same hashed pattern every time (the main tile on about half the tiles).
   Add a kind here once its variant PNGs exist (add new ones at the end, so painted maps keep their picks). */
/* a stone bridge's sides are brick (Raou's isometric tiles), with an arch cut through any side that faces lower ground, so you can see under it */
function bridgeSides(x,y,vh,D){const w=TW/2,k=key(x,y).replace(/\W/g,'_'),deck=5,p=4,rx=w/2-p;let under='';
  /* the arch fills the face between the deck and the water's surface (anything lower is hidden behind the water tile); the water carries on under the deck */
  const face=(nx,ny)=>{const t=MAP[ny]&&MAP[ny][nx]!==undefined&&ter(nx,ny),gap=t&&!t.v&&['water','shallow','mud','lava','ice'].includes(t.k)?(vh-vhOf(nx,ny))*HS:0,ry=Math.min(12,gap-2-deck);
    if(ry<4)return`M0 0H${w}V${D}H0Z`;
    if(!under)under=`<image href="${art('tiles/'+t.k)}" width="${T}" height="${T}" preserveAspectRatio="none" style="image-rendering:pixelated" transform="matrix(${w/T},${TH/2/T},${-w/T},${TH/2/T},${w},${gap})"/>`;
    return`M0 0H${w}V${D}H${w-p}V${deck+ry}A${rx} ${ry} 0 0 0 ${p} ${deck+ry}V${D}H0Z`};
  const L=face(x,y+1),R=face(x+1,y);
  return `<svg width="${TW}" height="${TH+D}"><defs><pattern id="sb${k}" patternUnits="userSpaceOnUse" width="${w}" height="${w}"><image href="art/tiles/stonebridge-side.png" width="${w}" height="${w}" style="image-rendering:pixelated"/></pattern></defs>${under}`
   +`<g transform="matrix(1,.5,0,1,0,${TH/2})"><path d="${L}" fill="url(#sb${k})"/><path d="${L}" fill="#000" opacity=".1"/></g>`
   +`<g transform="matrix(1,-.5,0,1,${w},${TH})"><path d="${R}" fill="url(#sb${k})"/><path d="${R}" fill="#000" opacity=".3"/></g>`
   +`<path d="M0 ${TH/2}L${w} ${TH}L${TW} ${TH/2}" stroke="#fff" stroke-opacity=".32" fill="none"/></svg>`}
const TILE_VARS={plain:[null,null,null,null,'fm-grass-2','fm-grass-3']/* plain-2, 3 and 6 removed (Dec 2026); the old Ashgrass art too: plain.png is now fm-grass-1, so variant 4 shows the main tile. Nulls keep the fm- grass at variants 5 and 6 on painted maps */,sand:[null,null,'sand-4',null,'fm-dirt-4','fm-brick-2']/* sand-2 and sand-3 removed (Dec 2026); the old main Sand too: sand.png is now fm-dirt-3, so variant 4 shows the main tile. Nulls keep the others' numbers on painted maps */,path:['fm-dirt-1','fm-dirt-2','fm-brick-1']/* fm-: Forgotten Memories' grass, dirt and brick-path tiles */,snow:['snow-2'],ice:['ice-2','ice-3','ice-4'],water:['water-2','water-3','water-4'],basalt:['basalt-2']};
function tileVariant(k,x,y){const V=BATTLE&&BATTLE.v;if(V&&V[y]){const n=+V[y][x]||0,v=n&&(TILE_VARS[k]||[])[n-1];return v&&ART_PNG.has('tiles/'+v)?'art/tiles/'+v+'.png':null}
  const vs=(TILE_VARS[k]||[]).filter(v=>ART_PNG.has('tiles/'+v));if(!vs.length)return null;
  const h=(Math.imul(x+1,73856093)^Math.imul(y+1,19349663))>>>0,i=h%(vs.length*2);return i<vs.length?'art/tiles/'+vs[i]+'.png':null}
/* the ground under a tree, rock or crystal: whatever ground surrounds it (the commonest ground kind and art among its 8 neighbours), so it matches
   the tiles painted round it. Cacti keep their sand and mangroves their own roots; a feature with no plain ground beside it keeps the old pick */
function featGround(k,x,y){if(['cactus','mangrove'].includes(k))return null;const n={};
  for(const[dx,dy]of[[0,-1],[1,0],[0,1],[-1,0],[-1,-1],[1,-1],[1,1],[-1,1]]){const a=x+dx,b=y+dy;if(!MAP[b]||!MAP[b][a])continue;const t=ter(a,b);
    if(t.v||t.c>=99||PROPS[t.k]||OVER_T.includes(t.k)||hiddenAt(a,b))continue;
    const v=tileVariant(t.k,a,b),id=t.k+'|'+(v||'');(n[id]=n[id]||{k:t.k,v,c:0}).c++}
  const best=Object.values(n).sort((p,q)=>q.c-p.c)[0];return best||null}
const SIDEC={};
function sideColor(src,cb){if(SIDEC[src])return cb(SIDEC[src]);const im=new Image();im.onload=()=>{const cv=document.createElement('canvas');cv.width=cv.height=1;const cx=cv.getContext('2d');cx.drawImage(im,0,0,1,1);let d;try{d=cx.getImageData(0,0,1,1).data}catch(_){return}/* opened from file://: PNG art can't be read back, keep the default */cb(SIDEC[src]=`rgb(${d[0]},${d[1]},${d[2]})`)};im.src=src}
function threatMap(){const m=new Map();for(const e of state.units.filter(u=>u.team==='e'&&u.hp>0&&!u.fresh&&!unseen(u))){const ms=reach(e),all=new Set([...ms,...fringeOf(e,ms)]);for(const k of all){if(!m.has(k))m.set(k,[]);m.get(k).push(e.id)}}return m}
function threatLine(k){const ids=danger&&threatMap().get(k);if(!ids||!ids.length)return danger?'<p class="hint">No enemy can reach this tile next turn.</p>':'';return`<p class="hint" style="color:#f0a08a">In reach of ${ids.length} enem${ids.length>1?'ies':'y'}: <b>${ids.map(i=>byId(i).name).join(', ')}</b> (ringed in red).</p>`}
/* 2x2 bosses: scale the art so the creature itself fills its whole 2x2 footprint (art has empty margins) */
const FILLS={};
function fillBox(img,src,flip){const go=f=>{if(img.dataset.s!==src)return;img.style.transformOrigin=`${f.cx}% ${f.by}%`;img.style.transform=`translate(${50-f.cx}%,${100-f.by}%) scale(${f.k*(flip?-1:1)},${f.k})`};
  if(FILLS[src])return go(FILLS[src]);const im=new Image();im.onload=()=>{const W=im.width,H=im.height,cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d');cx.drawImage(im,0,0);let d;try{d=cx.getImageData(0,0,W,H).data}catch(_){return}/* file:// PNGs can't be read back */
    let x0=W,x1=0,y0=H,y1=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>0){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    if(x1<x0)return;const bw=(x1-x0+1)/W,bh=(y1-y0+1)/H,k=Math.min(1/bw,1/bh,1.7)*.96;FILLS[src]={k,cx:(x0+x1+1)/2/W*100,by:(y1+1)/H*100};go(FILLS[src])};im.src=src}

/* ==================================================================
   RENDER: tiles, units (sprites, HP bars, type badges, deaths), top bar, then the panel
   ================================================================== */
/* the idle animation tick: swap units with a second idle frame (not while anything is animating) */
setInterval(()=>{IDLE_T++;if(typeof state==='undefined'||!state||busy||typeof uEls==='undefined')return;
  for(const u of state.units){if(u.hp<=0||!hasIdle2(u))continue;const el=uEls[u.id];if(!el)continue;const img=el.firstChild,src=sprite(u,'idle',mapWk(u));if(img.dataset.s===src)continue;img.dataset.s=src;if(!sheetFit(img,src,u.sz))img.src=src}},IDLE_MS);
/* Klaus's Flame Wall: a looping flame (art/fx/flame-wall.png) stands on each burning tile */
const FLAMES={};
function syncFlames(){const F=state.fire||{};for(const k in FLAMES)if(!F[k]||!FLAMES[k].isConnected){FLAMES[k].remove();delete FLAMES[k]}
  for(const k in F)if(!FLAMES[k]){const[x,y]=k.split(',').map(Number),p=tileTop(x,y,vhOf(x,y)),d=document.createElement('div');d.className='flame-wall';
    Object.assign(d.style,{left:p.x-32+'px',top:p.y+TH/2-50+'px',zIndex:(x+y)*4+3});boardEl.appendChild(d);FLAMES[k]=d}}
/* Frost Wall tiles (state.ice) get MrGoldVN's ice wall, frozen water (state.frz) his frozen ground: each rises in once, holds, and crumbles when it goes */
const ICE_OV={};
function syncIce(){const want={};for(const k in state.ice||{})want['w'+k]='ice-wall';for(const k in state.frz||{})want['g'+k]='frozen-ground';
  for(const id in ICE_OV)if(!want[id]||!ICE_OV[id].isConnected){const d=ICE_OV[id];delete ICE_OV[id];if(d.isConnected&&!d.classList.contains('gone')){d.classList.add('gone');setTimeout(()=>d.remove(),D(450))}else d.remove()}
  for(const id in want)if(!ICE_OV[id]){const[x,y]=id.slice(1).split(',').map(Number),p=tileTop(x,y,vhOf(x,y)),d=document.createElement('div');d.className=want[id];
    Object.assign(d.style,{left:p.x-48+'px',top:p.y+TH/2-(id[0]==='w'?78:76)+'px',zIndex:(x+y)*4+(id[0]==='w'?3:1)});boardEl.appendChild(d);ICE_OV[id]=d}}
/* a generated class key (G.role.move.weapon.tier) */
const isHi=(cls,sz)=>!sz&&typeof cls==='string'&&cls.startsWith('G.');
function render(){breakWalls();thinIce();revealCheck();fallCheck();
  const dg=danger&&phase==='player'?threatMap():new Map();
  const tk=danger&&phase==='player'?(ui==='terrain'?threatTile:(sel&&(ui==='menu'||ui==='target'||ui==='confirm'||ui==='items'))?key(byId(sel).x,byId(sel).y):null):null,thr=new Set(tk&&dg.get(tk)||[]);
  const tset=new Set(targets.flatMap(u=>cellsOf(u.x,u.y,u.sz||1).map(c=>key(...c)))),su=sel&&byId(sel),healer=su&&staffIdx(su)>=0&&!atkTargets(su).length&&eqIdx(su)<0;
  syncFlames();syncIce();
  boardEl.querySelectorAll('.tile').forEach(t=>{
    const k=t.dataset.k;t.classList.remove('mv','atk','hl','dg','tg','cur');t.classList.toggle('ice',!!(state.ice&&state.ice[k]));t.classList.toggle('fwall',!!(state.fire&&state.fire[k]));t.classList.toggle('acid',!!(state.acid&&state.acid[k]));t.classList.toggle('frz',!!(state.frz&&state.frz[k]));
    if(dg.has(k))t.classList.add('dg');
    if((ui==='move'||(ui==='idle'&&inspect))&&moveSet){if(moveSet.has(k))t.classList.add('mv');else if(fringe.has(k))t.classList.add(healer?'hl':'atk')}
    if((ui==='target'||ui==='confirm')&&tset.has(k))t.classList.add(tmode==='heal'?'hl':'atk','tg');
    {const ac=abTileCls(k);if(ac&&ac.length)t.classList.add(...ac)}
    if(pending&&cellsOf(pending.x,pending.y,pending.sz||1).some(c=>key(...c)===k))t.classList.add('cur');
    if(ui==='terrain'&&k===threatTile)t.classList.add('cur');
  });
  const live=new Set();
  for(const u of state.units){
    live.add(u.id);let el=uEls[u.id];
    if(!el){el=document.createElement('div');el.innerHTML='<img alt=""><div class="hpb"><i></i></div>';boardEl.appendChild(el);uEls[u.id]=el}
    el.className='unit '+u.team+(u.summon?' sum':'')+(u.stone?' stone':'')+(u.psn?' psn':'')+(u.boss?' boss':'')+(u.acted&&!u.canto&&!(busy&&u.id===lastActor)&&u.team==='p'?' done':'')+(thr.has(u.id)?' threat':'');
    {let s=el.querySelector('.elder-mark');if(u.elder&&u.hp>0&&!s){s=document.createElement('img');s.className='elder-mark';s.alt='Elite';s.src=art('nodes/elite');el.appendChild(s)}else if(!(u.elder&&u.hp>0)&&s)s.remove()}/* an elite fight's Elder: the map's red skull by its health bar */
    el.classList.toggle('warded',warded(u));/* a Ward Crystal's red glow */
    {let h=el.querySelector('.halo');const on=u.hp>0&&hasSt(u,'halo');if(on&&!h){h=document.createElement('div');h.className='halo';el.appendChild(h)}else if(!on&&h)h.remove()}/* Revivify's halo floats over their head */
    const ub=uBox(u);
    /* units with a move frame (horses: Kaya) show it while they slide to a new tile */
    {const ps=ub.l+','+ub.t,mv=el.dataset.pos&&el.dataset.pos!==ps&&u.hp>0&&castPng(u,'move');el.dataset.pos=ps;
     if(mv){const img=el.firstChild;img.src=mv;clearTimeout(el._mv);el._mv=setTimeout(()=>{if(img.dataset.s&&!img.dataset.s.startsWith('sheet:'))img.src=img.dataset.s},300)}}
    el.style.left=ub.l+'px';el.style.top=ub.t+'px';el.style.zIndex=unitZ(u);{const w=ub.w+'px';if(el.style.width!==w){el.style.width=el.style.height=w;el.firstChild.style.width=el.firstChild.style.height=w}}
    if(u.hp<=0&&!el.dataset.dead&&el.isConnected&&el.style.opacity!==''){el.dataset.dead=1;dieFx(el,boardEl,ub.l+ub.w/2,ub.t+ub.h/2,u,1)}else if(u.hp>0)delete el.dataset.dead;
    el.style.opacity=u.hp>0?1:0;
    const src=sprite(u,'idle',mapWk(u)),img=el.firstChild;if(img.dataset.s!==src){img.dataset.s=src;img.style.transform='';img.style.transformOrigin='';img.style.marginLeft='';if(!sheetFit(img,src,u.sz)){img.src=src;if(u.sz===2||u.sz>1&&src.startsWith('data:'))fillBox(img,src,u.team==='e')}/* bosses: load and measure the strike frame now so the first attack shows it */if(u.sz>1&&!sheetOf(src)){const s2=sprite(u,'strike',mapWk(u));if(!FILLS[s2])fillBox(new Image(),s2)}}img.classList.toggle('hi',isHi(u.cls,u.sz));img.classList.toggle('artl',artLeft(img.dataset.s));
    {const bi=el.querySelector('.hpb i'),bb=barsOf(u);bi.style.width=(bb?bb.frac:u.hp/u.maxhp)*100+'%';
     if(bb){bi.style.background=BAR_COL[bb.n]||'';bi.parentNode.style.background=bb.n>1?BAR_COL[bb.n-1]:'';el.style.setProperty('--hf',BAR_HF[bb.n]||'');
      const was=+el.dataset.bars||u.bars;el.dataset.bars=bb.n;if(bb.n<was&&u.hp>0){pop(u,'The shell shatters!','dmg');sfx('broke');{const sm=MON_SHEET[u.cls]&&MON_SHEET[u.cls].smash;if(sm!=null){shake();sheetPlay(u,[sm,sm,sm,sm,sm])}}/* the Heart bursts apart, then pulls back together */if(u.cls==='CrystalHeart')sfx('heartbeat-crystalheart-fast');toast(`${u.name} cracks: ${bb.n} bar${bb.n===1?'':'s'} left`)}}}
  }
  for(const id in uEls)if(!live.has(id)){uEls[id].remove();delete uEls[id]}
  propsRender();aimFade();darkFade();hiddenFade();beamFade();intentLines();{const H=hazardTiles(),A=avTiles();boardEl.querySelectorAll('.tile[data-k]').forEach(e=>{e.classList.toggle('warn',H.has(e.dataset.k));e.classList.toggle('avwarn',A.has(e.dataset.k))})}
  $('#turn').textContent=`Floor ${run?run.n:1} · Turn ${state.turn}`+(phase==='enemy'?' · Enemy':'');
  $('#obj').innerHTML=`<div><b>Goal</b>${goalShort()}</div><div><b>Lose</b>${loseText()}</div>`;
  {const bo=bonusShort(),hz=hazardText(),o2=$('#obj2');o2.hidden=!(bo||hz);o2.innerHTML=(bo?`<div><b>Bonus</b>${bo}</div>`:'')+(hz?`<div class="hz"><b>Hazard</b>${hz}</div>`:'')}/* the bonus and hazard: their own box to the right */
  const idle=phase==='player'&&!busy&&!over;

  $('#btnEnd').disabled=!idle;
  $('#btnEnd').classList.toggle('pulse',idle&&state.units.filter(u=>u.team==='p').every(u=>u.acted));
  $('#btnDanger').classList.toggle('on',danger);
  $('#btnDev').hidden=!settings.dev;
  {const b=$('#btnMap');b.hidden=!(run&&run.map);if(!b.hidden&&!b.firstChild.src)b.firstChild.src=mapIconArt()}
  renderPanel();
}

/* ==================================================================
   UNIT CARD AND ITEM LIST: shared bits of the side panel
   ================================================================== */
/* the unit panel shows only what its tile gives it */
const terrBonus=t=>[t.df?`+${t.df} Def`:'',t.av?`${t.av>0?'+':''}${t.av} Avo`:''].filter(Boolean).join(' ');
function terrText(t){return t.n+(t.df?` +${t.df} Def`:'')+(t.av?` ${t.av>0?'+':''}${t.av} Avo`:'')+(t.slow?' · −1 Move':'')}
function itemRows(u,btn){
  const ei=eqIdx(u);
  return`<div class="inv">${u.items.map((it,i)=>{const w=IT[it.k],tag=btn?'button':'div';
    return`<${tag} class="it${i===ei?' eqd':''}${btn&&itemSel===i?' sel':''}"${btn?` data-act="item:${i}" type="button"`:''}><img src="${icon(it.k)}" alt="">${w.n}${it.d?' <em>drops</em>':''}<span class="u">${[w.r&&w.t!=='item'?`Rng ${rngTxt(w.r)}`:'',endless(it.k)?'':`${it.u}/${w.uses}`].filter(Boolean).join(' · ')}</span></${tag}>`}).join('')||'<p class="skd">No items.</p>'}</div>`;
}
/* enemy card: its types, and what it's weak to or resists */
const TAG_BEATEN={armoured:'Hammers',beast:'Hunting Spear, Bows',colossal:'Giantslayer',infernal:'Light',plant:'Fire',ice:'Fire',ooze:'Lightning',scaled:'Ice'};
const EL_N={fire:'Fire',ice:'Ice',lightning:'Lightning',light:'Light',dark:'Dark'};
function monTypes(u){if(u.team!=='e')return'';const tg=tagsOf(u),wk=[...new Set([...tg.map(t=>TAG_BEATEN[t]),...weakOf(u).map(e=>EL_N[e]||e)])].filter(Boolean),rs=resOf(u).map(e=>EL_N[e]||e);
  if(!tg.length&&!wk.length&&!rs.length)return'';
  return`<div class="eq mtypes">${tg.map(t=>`<span class="mty"><img src="${tagArt(t)}" alt="">${TAGS[t].n}</span>`).join('')}${wk.length?`<span class="mwk">Weak: ${wk.join(', ')}</span>`:''}${rs.length?`<span class="mrs">Resists: ${rs.join(', ')} (½)</span>`:''}</div>`}
/* bonuses from relics and food, for the green +N on a unit's sheet (target-free ones only) */
function sheetBonus(u){const o={str:0,mag:0,def:0,res:0,atk:0,hit:0,crit:0,avo:0,mov:0};if(u.cls==='CrystalHeart'){o.def=o.res=3*crystalsUp();o.tip={def:[['Blight Crystals',o.def]],res:[['Blight Crystals',o.res]]};return o}/* the Blight Crystals still standing */if(u.team!=='p'||!run)return o;
  const ei=eqIdx(u),w=ei>=0?IT[u.items[ei].k]:{mt:0,hit:0},d={team:'e',cls:'Wolf',x:-99,y:-99,hp:1,maxhp:1};
  const a=relicCalc(u,w,d,{init:u}),dp=relicCalc(d,{mt:0},u,{init:d}),dm=relicCalc(d,{mt:0,mag:true},u,{init:d});
  Object.assign(o,{atk:a.pow,hit:a.acc,crit:a.crit,def:dp.df,res:dm.df,avo:dp.avo,mov:relicMov(u)});if(M('vigourApple'))o.str=o.mag=1;
  /* where each bonus comes from, for the +N tooltip */
  const ap=(MEALS.vigourApple||{}).n||'Vigour Apple';o.tip={atk:a.src.pow,hit:a.src.acc,crit:a.src.crit,def:dp.src.df,res:dm.src.df,avo:dp.src.avo,str:o.str?[[ap,1]]:[],mag:o.mag?[[ap,1]]:[]};return o}
/* an Injured unit's losses, a red −N next to the stat on its sheet (the number shown already has it taken off) */
const injDown=(u,s)=>!u.injured?0:s==='hp'?INJURY.hp:s==='mov'?INJURY.mov:s==='spd'?INJURY.spd:s===(usesMag(u)?'mag':'str')?INJURY.pow:0;
const injChip=(u,s)=>{const n=injDown(u,s);return n?`<small class="inj-down" data-tip="Injury −${n}" tabindex="0">−${n}</small>`:''};
const upChip=(n,src)=>n>0?`<small class="dmg-up" data-tip="${src&&src.length?src.map(([l,v])=>`${l} ${v>0?'+':''}${v}`).join(' · '):'From relics and food'}" tabindex="0">+${n}</small>`:'';
function card(u){
  const ei=eqIdx(u),si=staffIdx(u),wi=ei>=0?ei:si,w=wi>=0?IT[u.items[wi].k]:null,sk=u.skill&&SKILLS[u.skill],t=ter(u.x,u.y);
  let h=`<div class="uc ${u.team}"><img class="por" ${picAttrs(portrait(u),56)} alt=""><div class="uci">
   <div class="ch"><b>${u.name}</b><span>${CLS[u.cls].n} · Lv ${u.lv}</span></div>
   <div class="hp"><span class="bar"><i style="width:${u.bars?barsOf(u).frac*100:u.hp/u.maxhp*100}%${u.bars?`;background:${BAR_COL[barsOf(u).n]}`:''}"></i></span><span>${u.hp}/${u.maxhp} HP${u.bars?` · Bar ${barsOf(u).n}/${u.bars}`:''}</span></div>
   ${u.team==='p'?`<div class="xp"><span class="bar"><i style="width:${u.exp}%"></i></span><span>${u.exp} EXP</span></div>`:''}${mpLine(u)}${stChips(u)}${monMoves(u)}${monTypes(u)}
   <div class="eq">${w?`<img src="${icon(w.key)}" alt="">${w.n} (Rng ${rngTxt(rngShow(u,w))})`:'Unarmed'}${sk?` · <b class="sk">${sk.n}</b>`:''}${terrBonus(t)?` · ${terrBonus(t)}`:''}${u.psn?` · <b class="psnt">Poisoned (${u.psn})</b>`:''}${(()=>{const g=gearOf(u),t=Object.entries(g).filter(([,v])=>v).map(([k,v])=>`${v>0?'+':''}${v} ${GEAR_N[k]}`);return t.length?` · Gear ${t.join(', ')}`:''})()}</div>
  </div><button class="mini" type="button" data-act="sheet:${u.id}">Details</button></div>
  <div class="ueq"><div class="ueq-h">Equipment</div>${itemRows(u,false)}</div>`;
  return h;
}

/* ---- unit sheet (two pages, cycles through the same team) ---- */
const TN={blade:'Blade',dagger:'Dagger',heavy:'Heavy',pole:'Polearm',bow:'Bow',art:'Sigil',spirit:'Staff',instrument:'Instrument',item:'Item'};
let sheetU=null,sheetPg=0,sheetIt=null;

/* ==================================================================
   UNIT SHEET: the full stats pop-up (Personal / Items or Stats tabs)
   ================================================================== */
function sheetEl(){
  let el=$('#sheet');if(el)return el;
  el=document.createElement('div');el.id='sheet';el.className='sheet';el.hidden=true;document.body.appendChild(el);
  let sx=null,sy=0,swiped=false;
  el.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;swiped=false});
  el.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5){swiped=true;cycleSheet(dx<0?1:-1)}});
  el.addEventListener('click',e=>{if(swiped){swiped=false;return}const b=e.target.closest('[data-s]');if(!b){if(e.target===el)closeSheet();return}
    const a=b.dataset.s;
    if(a==='x')closeSheet();
    else if(a==='chart')effChart();
    else if(a==='prev'||a==='next')cycleSheet(a==='next'?1:-1);
    else if(a==='p0'||a==='p1'){sheetPg=+a[1];sheetIt=null;sfx('tick');drawSheet()}
    else if(a[0]==='i'){const i=+a.slice(1);sheetIt=sheetIt===i?null:i;drawSheet()}
});
  document.addEventListener('keydown',e=>{if(el.hidden)return;if(e.key==='Escape')closeSheet();else if(e.key==='ArrowRight')cycleSheet(1);else if(e.key==='ArrowLeft')cycleSheet(-1)});
  return el;
}
function sheetList(u){return state.units.filter(o=>o.team===u.team&&o.hp>0)}
function openSheet(u){if(!u)return;sheetU=u.id;sheetPg=0;sheetIt=null;sfx('select');drawSheet();sheetEl().hidden=false}
function closeSheet(){sheetEl().hidden=true;sheetU=null}
function cycleSheet(d){const u=byId(sheetU);if(!u)return;const L=sheetList(u);if(L.length<2)return;sheetU=L[(L.indexOf(u)+d+L.length)%L.length].id;sheetIt=null;sfx('tick');drawSheet()}
function skillBlock(u){
  const row=(id,tag,dim)=>`<div class="skr${dim?' dim':''}"><b>${SKILLS[id].n}</b><span class="tag">${tag}</span><small>${SKILLS[id].d}</small></div>`;
  let rows=u.skill?row(u.skill,'Personal'):'';
  (u.skills||[]).forEach(x=>{rows+=row(x.id,'Learned')});
  return`<div class="sskill"><div class="skh"><span class="sl">Skills</span></div><div class="skl">${rows||'<small class="capn">None</small>'}</div></div>`;
}
function rngTxt(r){return r[0]===r[1]?r[0]:r[0]+'–'+r[1]}
function itemInfo(u,k){
  const x=IT[k];
  if(x.t==="item")return`<b>${x.n}</b> · Restores ${salveAmt(k)} HP and cures poison. Usable on the map between fights too.`;
  if(x.t==='gear')return`<b>${x.n}</b> · Gear · ${gearText(x)} while carried. Can be traded.`;
  if(x.t==='spirit')return`<b>${x.n}</b> · ${TN.spirit} · Heals ${x.amt} HP${x.regen?`, then ${x.regen} HP a turn for 3 turns`:''} · Rng ${rngTxt(x.r)}`+(canUse(u,k)?'':` · ${u.name} can't use this.`);
  if(x.t==='instrument')return`<b>${x.n}</b> · ${TN.instrument} · Can't attack or heal; used for songs.`;
  return`<b>${x.n}</b> · ${TN[x.t]}${x.el?' · '+ELN[x.el]:''} · Mt ${x.mt} · Hit ${x.hit} · Crit ${x.crit||0} · Wt ${x.wt||0} · Rng ${rngTxt(x.r)}${x.wt&&u.str!=null&&wtOver(u,x)?` · ${u.name} loses ${wtOver(u,x)} Spd`:''}${x.brave?' · Strikes twice in a row':''}${x.mag?' · Uses Mag':''}${x.quick?` · +${x.quick} Spd for doubling`:''}${x.thrown?' · Thrown':''}${effOf(x).length?` · <span class="effv">Effective vs ${effOf(x).map(t=>TAGS[t].n).join(', ')}</span>`:''}`+(canUse(u,k)?'':` · ${u.name} can't wield this.`);
}
function drawSheet(){
  const u=byId(sheetU),el=sheetEl();if(!u){closeSheet();return}
  const L=sheetList(u),idx=L.indexOf(u)+1,ei=eqIdx(u),w=ei>=0?IT[u.items[ei].k]:null,sk=u.skill&&SKILLS[u.skill],t=ter(u.x,u.y);
  const SB=sheetBonus(u),bar=(l,v,b=0,k)=>`<div class="srow"><span class="sl">${l}</span><span class="sbar"><i style="width:${Math.min(100,(v+b)/30*100)}%"></i></span><b>${v+b}${upChip(b,k&&SB.tip&&SB.tip[k])}${k?injChip(u,k):''}</b></div>`;
  const wt=CLS[u.cls].w.map(tp=>{const own=u.items.find(i=>IT[i.k].t===tp),k=own?own.k:Object.keys(IT).find(k=>IT[k].t===tp);/* the icon of a weapon they carry of that type (Maelis: her Dawn Sigil), else the type's first weapon */return`<span class="wt">${k?`<img src="${icon(k)}" alt="">`:''}${TN[tp]}</span>`}).join('');
  let pg;
  if(sheetPg===0){
    /* immunities: can't be pushed (bosses, big monsters, Iron Body, Steady), Stone, Root */
    const imm=[...(canPush(u)?[]:['Knockback']),...(stImmune(u,'stone')?['Stone']:[]),...(stImmune(u,'root')?['Root']:[])];
    pg=`<div class="sgrid">${shown(u).filter(s=>s!=='hp').map(s=>bar(SL[s],s==='lck'?LK(u):u[s],SB[s]||0,s)).join('')}</div>
    <div class="sinfo"><div><span class="sl">Move</span><b>${u.mov+SB.mov}${upChip(SB.mov)}${injChip(u,'mov')}</b></div><div><span class="sl">BST</span><b>${bst(u)}</b></div><div><span class="sl">Terrain</span><b>${terrText(t)}</b></div><div class="wide"><span class="sl">Weapons</span><span class="wts">${wt}</span></div>${imm.length?`<div class="wide"><span class="sl">Immune</span><b>${imm.join(', ')}</b></div>`:''}${CLS[u.cls].weak?`<div class="wide"><span class="sl">Weak to</span><b>${weakOf(u).map(e=>({fire:'Fire',ice:'Ice',lightning:'Lightning',light:'Light',dark:'Dark'})[e]||e).join(', ')} (×2 Mt)</b></div>`:''}${resOf(u).length?`<div class="wide"><span class="sl">Resists</span><b>${resOf(u).map(e=>({fire:'Fire',ice:'Ice',lightning:'Lightning',light:'Light',dark:'Dark',nature:'Nature'})[e]||e).join(', ')} (½ damage)</b></div>`:''}${stChips(u)?`<div class="wide"><span class="sl">Status</span>${stChips(u)}</div>`:''}</div>
    ${skillBlock(u)}${monSheet(u)}`;
  }else{
    const atk=w?(w.mag?u.mag:u.str)+w.mt:'–',hit=w?w.hit+u.skl*2+Math.floor(LK(u)/2):'–',crit=w?(w.crit||0)+(CLS[u.cls].crit||0)+Math.floor(u.skl/2):'–';
    pg=`<div class="scmb">${[['Atk',atk,w?SB.atk:0,'atk'],['Hit',hit,w?SB.hit:0,'hit'],['Crit',crit,w?SB.crit:0,'crit'],['Avo',AS(u,w)*2+LK(u),SB.avo,'avo'],['AS',AS(u,w)],['Rng',w?rngTxt(rngShow(u,w)):'–']].map(([l,v,b=0,k])=>`<div><span class="sl">${l}</span><b>${typeof v==='number'?v+b:v}${upChip(b,k&&SB.tip&&SB.tip[k])}</b></div>`).join('')}</div>
    <div class="sitems">${u.items.map((it,i)=>{const x=IT[it.k];return`<button type="button" class="srit${i===ei?' eqd':''}${sheetIt===i?' sel':''}${isWpn(it.k)&&!canUse(u,it.k)?' no':''}" data-s="i${i}"><span class="e">${i===ei?'E':''}</span><img src="${icon(it.k)}" alt="">${x.n}${it.d?' <em>drops</em>':''}<span class="u">${[x.r&&x.t!=='item'?`Rng ${rngTxt(x.r)}`:'',endless(it.k)?'':`${it.u}/${x.uses}`].filter(Boolean).join(' · ')}</span></button>`}).join('')||'<p class="sid">No items.</p>'}</div>
    ${sheetIt!=null&&u.items[sheetIt]?`<p class="sid">${itemInfo(u,u.items[sheetIt].k)}</p>`:(isHi(u.cls,u.sz)||u.team==='p'?'<p class="sid dim">Click an item to see its stats. E marks the equipped weapon.</p>':'<p class="sid dim">Click an attack to see its stats.</p>')}`;
  }
  const dis=L.length<2?' disabled':'';
  el.innerHTML=`<div class="sbx ${u.team}" role="dialog" aria-label="${u.name} details">
   <div class="snav"><button type="button" data-s="prev" aria-label="Previous unit"${dis}>◀</button><span>${{p:'Allies',e:'Enemies',g:'Others'}[u.team]} · ${idx}/${L.length}</span><button type="button" data-s="next" aria-label="Next unit"${dis}>▶</button><button type="button" class="sx" data-s="x" aria-label="Close">✕</button></div>
   <div class="shd"><img ${picAttrs(portrait(u),92)} alt=""><div class="shi"><b class="sn">${u.name}</b><span class="sc">${CLS[u.cls].n}${u.boss?' <em>Boss</em>':''}</span>${horseOf(u)?`<span class="sc">Horse: ${horseOf(u)}</span>`:''}${tagsOf(u).length?`<button type="button" class="stags" data-s="chart" aria-label="Effective damage chart">${tagsOf(u).map(t=>`<img src="${tagArt(t)}" alt="">${TAGS[t].n}`).join(' · ')}</button>`:''}<span class="slv">Lv ${u.lv}${u.team==='p'?` · ${u.exp} EXP`:''}</span><div class="hp"><span class="bar"><i style="width:${u.bars?barsOf(u).frac*100:u.hp/u.maxhp*100}%${u.bars?`;background:${BAR_COL[barsOf(u).n]}`:''}"></i></span><span>${u.hp}/${u.maxhp}${injChip(u,'hp')} HP${u.bars?` · Bar ${barsOf(u).n}/${u.bars}`:''}</span></div></div></div>
   <div class="stabs"><button type="button" data-s="p0" class="${sheetPg===0?'cur':''}">Personal</button><button type="button" data-s="p1" class="${sheetPg===1?'cur':''}">${isHi(u.cls,u.sz)||u.team==='p'?'Items':'Stats'}</button></div>
   <div class="spg">${pg}</div></div>`;
}

/* ==================================================================
   SIDE PANEL AND FLOATING MENUS: what the panel shows in each ui state, plus the
   command menu and the forecast pop-out that float beside units on the board
   ================================================================== */
/* damage in the forecast: the number as normal, any bonus from relics, skills, statuses and abilities as a small green +N, its sources on hover */
const BASE_POW=/^(High ground|Str|Mag|Gear Str|.* Mt( \(.*\))?)$/;
function dmgBonus(r){const src=(r.br&&r.br.pow||[]).filter(([l,v])=>v>0&&!BASE_POW.test(l));return{n:src.reduce((a,[,v])=>a+v,0),src}}
/* the small green +N after a damage number; src = [[label, amount]] */
const bonusChip=src=>{const n=src.reduce((a,[,v])=>a+v,0);return n?`<small class="dmg-up" data-tip="${src.map(([l,v])=>`${l} +${v}`).join(' · ')}" tabindex="0">+${n}</small>`:''};
/* ▲ effective (×2 might: weakness or slayer), ▼ resisted (half damage) */
const effMark=r=>r.eff?'<b class="eff-up" data-tip="Effective: weapon might ×2" tabindex="0">▲</b>':r.res?'<b class="eff-down" data-tip="Resisted: half damage" tabindex="0">▼</b>':'';
function dmgTxt(r){const k=r.k||r.n*(r.x2||1);/* doubling × brave (Twin Fangs: just the first strike) */return `${r.dmg}${effMark(r)}${bonusChip(dmgBonus(r).src)}${k>1?' ×'+k:''}`}
function renderPanel(){
  let h='',fm='';const u=sel&&byId(sel);
  if(over)h=`<p class="hint">${over==='win'?'Battle won.':'The run has ended.'}</p>`;
  else if(phase==='enemy')h=(acting&&acting.hp>0?card(acting):'')+'<p class="hint">The enemy is moving…</p>';
  else if(ui==='move')h=card(u)+(u.canto?`<p class="hint">Click a blue tile to move, or anywhere else to stay put.</p><div class="acts"><button type="button" data-act="cancel">Stay</button></div>`:`<p class="hint">Click a blue tile to move, or a red enemy to move into range and attack it.</p><div class="acts"><button type="button" data-act="menu">Back</button></div>`);
  else if(ui==='menu'){
    const at=atkTargets(u).length,ht=healTargets(u).length;
    h=card(u)+threatLine(key(u.x,u.y));fm=`<div class="acts">${movedSel(u)?'':'<button class="go" type="button" data-act="move">Move</button>'}${abilOf(u).length?'<button class="go" type="button" data-act="abil">Abilities</button>':''}${at?'<button class="go" type="button" data-act="attack">Attack</button>':''}${ht?'<button class="go" type="button" data-act="heal">Heal</button>':''}${canSummon(u)?`<button class="go" type="button" data-act="summon">Summon ${famOf(u).n}</button>`:''}${leverNear(u)?'<button class="go" type="button" data-act="lever">Pull Lever</button>':''}<button type="button" data-act="items">Items</button>${tradeMates(u).length?'<button type="button" data-act="trade">Trade</button>':''}<button type="button" data-act="wait">Wait</button><button type="button" data-act="cancel">Back</button></div>`;
  }
  else if(ui==='abil'||ui==='aim'){const r=abPanel(u);h=r.h;fm=r.fm}
  else if(ui==='items'){
    const it=itemSel!=null?u.items[itemSel]:null;let ops='';
    if(it){if(isWpn(it.k)&&canUse(u,it.k)&&itemSel!==eqIdx(u))ops+='<button class="go" type="button" data-act="equip">Equip</button>';if(IT[it.k].t==='item'&&(u.hp<u.maxhp||u.psn))ops+='<button class="go" type="button" data-act="use">Use</button>';if(isWpn(it.k)&&!canUse(u,it.k))ops+=`<span class="hint">${u.name} can't wield this.</span>`}
    h=`<div class="ch"><b>${u.name}</b><span>Items · ${u.hp}/${u.maxhp} HP</span></div>`+itemRows(u,true)+`<div class="acts">${ops}<button type="button" data-act="menu">Back</button></div>`;
  }
  else if(ui==='target'){const sw=tmode==='atk'?(healTargets(u).length?'<button class="go" type="button" data-act="heal">Heal</button>':''):(atkTargets(u).length?'<button class="go" type="button" data-act="attack">Attack</button>':'');h=card(u)+`<p class="hint">Click a highlighted ${tmode==='heal'?'ally to heal':'enemy to see the forecast'}, then click it again to ${tmode==='heal'?'heal':'attack'}.</p>`;fm=`<div class="acts">${sw}${canSummon(u)?`<button class="go" type="button" data-act="summon">Summon ${famOf(u).n}</button>`:''}${leverNear(u)?'<button class="go" type="button" data-act="lever">Pull Lever</button>':''}<button type="button" data-act="items">Items</button>${tradeMates(u).length?'<button type="button" data-act="trade">Trade</button>':''}<button type="button" data-act="wait">Wait</button><button type="button" data-act="menu">Back</button></div>`}
  else if(ui==='confirm'){
    if(tmode==='heal'){const si=spiritFor(u,pending),w=IT[u.items[si].k],amt=Math.min(w.amt,pending.maxhp-pending.hp);
      h=`<div class="wsel"><img src="${icon(w.key)}" alt="">${w.n}</div><p class="hint">Heal <b>${pending.name}</b>: ${pending.hp} → ${pending.hp+amt} HP. Click ${pending.name} again or press Heal.</p><div class="acts"><button class="go" type="button" data-act="doheal">Heal</button><button type="button" data-act="back">Back</button></div>`}
    else{
      const f=forecast(u,pendW,pending),A=f.A,D=f.D,list=wpnsAt(u,f.dist,pending);
      const aft=(hp,s)=>Math.max(0,hp-(s?s.dmg*s.n:0)),effT=tagsOf(pending).filter(t=>effOf(f.aw).includes(t)||Object.entries(SLAYER).some(([k,v])=>v===t&&has(u,k)));
      /* the forecast pops out on the board next to the fight; the panel keeps the attacker's card */
      h=card(u)+`<p class="hint">Attack ${pending.name}? Click it again, or press Attack.</p>`;
      fm=`<div class="ufc-h"><span class="pc">${u.name}</span>${list.length>1?'<button class="mini" type="button" data-act="wprev" aria-label="Previous weapon">◀</button>':''}<img src="${icon(f.aw.key)}" alt="" title="${f.aw.n}">${list.length>1?'<button class="mini" type="button" data-act="wnext" aria-label="Next weapon">▶</button>':''}<span class="ec">${pending.name}</span></div>
      <div class="ufc-w">${f.aw.n}<button class="mini" type="button" data-act="chart" aria-label="Effective damage chart">?</button></div>
      ${A.hd?`<div class="ufc-w hgt">${A.hd>0?`High ground: +${A.hd*10} Hit, +${A.hd} Dmg`:`Low ground: ${A.hd*10} Hit`}</div>`:''}
      <div class="ufc-g"><b>${u.hp}→${aft(u.hp,D)}</b><i>HP</i><b>${pending.hp}→${aft(pending.hp,A)}</b><b>${dmgTxt(A)}</b><i>DMG</i><b>${D?dmgTxt(D):'–'}</b><b>${A.hit}%</b><i>HIT</i><b>${D?D.hit+'%':'–'}</b><b>${A.crit}%</b><i>CRT</i><b>${D?D.crit+'%':'–'}</b><b>${AS(u,f.aw)}</b><i>AS</i><b>${AS(pending,f.dw)}</b></div>
      ${A.eff?`<button type="button" class="effl" data-act="chart">${effT.map(t=>`<img src="${tagArt(t)}" alt="">`).join('')}Effective ×${A.eff}</button>`:''}
      <div class="ufc-b"><button class="go" type="button" data-act="attack-go">Attack</button><button type="button" data-act="back">Back</button></div>`+devPanel([devBreak(u,pending,A),D&&devBreak(pending,u,D)]);
    }
  }
  else if(inspect)h=card(inspect)+(inspect.team==='e'?'<p class="hint">Red tiles show where it can strike next turn. Right-click enemies to see detailed stats.</p>':'');
  else if(ui==='terrain')h=terInfo;
  else h=`<p class="hint"><b>${BATTLE.title}.</b> Click one of your units to move it. Right-click enemies to see detailed stats. Drag to pan the map, scroll to zoom.</p>`;
  panel.innerHTML=h;
  /* the command menu and the forecast dock in a bottom corner of the map view, on the side away from the fight */
  let mEl=$('#umenu');if(!mEl||!mEl.isConnected){mEl=document.createElement('div');mEl.id='umenu';mEl.className='umenu';vp.appendChild(mEl);
    for(const ev of['pointerdown','pointerup','wheel'])mEl.addEventListener(ev,e=>e.stopPropagation());mEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||busy)return;if(b.dataset.dev){settings.devMin=!settings.devMin;saveOpts();b.parentNode.classList.toggle('min',settings.devMin);b.textContent=settings.devMin?'Dev ▸':'▾';return}act(b.dataset.act)})}
  const pop=ui==='confirm'&&tmode==='atk'&&pending||ui==='aim'&&abT&&ABIL[abSel].side!=='self'&&unitAt(abT.x,abT.y);mEl.classList.toggle('ufc',!!pop||ui==='aim'&&!!abT);mEl.classList.toggle('aim',ui==='aim');
  if(fm&&(pop||u)){mEl.innerHTML=fm;mEl.hidden=false;const xs=[u,pop?pending:null].filter(Boolean).map(o=>{const r=uBox(o);return cam.x+(r.l+r.w/2)*cam.s}),mid=xs.reduce((a,x)=>a+x,0)/xs.length;
    mEl.classList.toggle('dl',mid>vb().w/2);mEl.classList.toggle('dr',mid<=vb().w/2)}else mEl.hidden=true;
}
/* dev mode: the full working behind a forecast, from calc()'s br. C = calc() result, X attacks Y.
   ab (optional) = {n, m (damage multiplier), flat, hitAdd} for abilities */
function devBreak(X,Y,C,ab){
  if(!settings.dev||!C||!C.br)return'';const B=C.br,sg=v=>v<0?'−'+(-v):'+'+v;
  const sec=(t,l,tot)=>`<div class="dvs"><b>${t}</b>${l.map(([k,v])=>`<div><span>${k}</span><i>${sg(v)}</i></div>`).join('')||'<div><span>nothing</span><i>0</i></div>'}<div class="dvt"><span>= ${t}</span><i>${tot}</i></div></div>`;
  const powA=ab&&!ab.flat?Math.round(C.pow*ab.m):C.pow,base=Math.max(0,powA-C.df);
  let d=ab&&ab.flat?`<div>${ab.n}: flat <i>${ab.flat}</i> (ignores Def)</div>`:`${ab&&ab.m!==1?`<div><span>${ab.n} ×${ab.m}</span><i>${C.pow} → ${powA}</i></div>`:''}<div><span>Pow − ${B.mag?'Res':'Def'}</span><i>${powA} − ${C.df} = ${base}</i></div>${B.mods.map(([k,v])=>`<div><span>${k}</span><i>×${v}</i></div>`).join('')}`;
  const dmg=ab?ab.dmg:C.dmg,hitAdd=ab&&ab.hitAdd||0,hit=ab?ab.hit:C.hit;
  return`<div class="dvh">${X.name} → ${Y.name}</div>${sec('Pow',B.pow,C.pow)}${sec(B.mag?'Res':'Def',B.df,C.df)}
  <div class="dvs"><b>Damage</b>${d}<div class="dvt"><span>= per hit${!ab&&(C.k||C.n*(C.x2||1))>1?` (×${C.k||C.n*(C.x2||1)} strikes)`:ab&&ab.hits>1?` (×${ab.hits} hits)`:''}</span><i>${dmg}</i></div></div>
  ${sec('Hit',B.acc,B.accT)}${sec('Avoid',B.avo,B.avoT)}<div class="dvs"><div class="dvt"><span>Hit − Avoid${hitAdd?` ${sg(hitAdd)} ability`:''}${ab&&ab.sure?' (never misses)':''}</span><i>${hit}%</i></div></div>
  ${sec('Crit',B.crit,B.critT)}${B.noCrit?'<div class="dvn">Enemies can’t crit → 0%</div>':''}
  ${ab?'':`<div class="dvs"><div class="dvt"><span>AS ${B.asx}${B.bonus?' +'+B.bonus:''} vs ${B.asy} (doubles at +4)</span><i>${C.n>1?'doubles':'single'}</i></div></div>`}`;
}
/* the breakdown floats beside the forecast */
/* dev breakdown can be shrunk to a small tab; settings.devMin remembers it between forecasts */
function devPanel(parts){const h=parts.filter(Boolean).join('<hr>');return h?`<div class="ufc-dev${settings.devMin?' min':''}"><button type="button" class="dvx" data-dev="1" title="Show/hide breakdown">${settings.devMin?'Dev ▸':'▾'}</button>${h}<div class="dvn">Rolled later: crit ×3, Bulwark/Iron Skin/Spell Ward halve, Whirlwind. Hit uses the average of two rolls.</div></div>`:''}
panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||busy)return;act(b.dataset.act)});
/* cast PNGs taller than 64px (a rider on a horse) show at full height, feet still on the tile */
document.addEventListener('load',e=>{const i=e.target;if(i.tagName!=='IMG'||!i.classList.contains('hi')||!i.src.includes('/art/cast/'))return;const h=i.naturalHeight;
  if(h>64){i.style.setProperty('height',h+'px','important');i.style.marginTop=(-15-(h-64))+'px'}else{i.style.removeProperty('height');i.style.marginTop=''}
  /* wider ones (Arthur's horse, 69px) keep their width too, anchored on the left like the pose frames */
  const w=i.naturalWidth;if(w>64)i.style.setProperty('width',w+'px','important');else if(!i.onload)i.style.removeProperty('width')},true);

/* Danger on: a red line from each awake enemy to the unit it means to attack next turn (its aiPlan as things stand; earlier enemies moving can change it) */
function intentLines(){let svg=boardEl.querySelector('svg.intent');const on=danger&&phase==='player'&&!over;if(!on){if(svg)svg.remove();return}
  if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','intent');svg.innerHTML='<defs><marker id="ia" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ff4a3d"/></marker></defs>';boardEl.appendChild(svg)}
  let h='';for(const e of state.units){if(e.team!=='e'||e.hp<=0||e.wall||e.sleep||e.crystal||e.fresh||(typeof unseen==='function'&&unseen(e)))continue;
    const p=aiPlan(e),to=p.target||(p.abil&&p.aim&&unitAt(p.aim.x,p.aim.y));if(!to||to.team!=='p')continue;
    const a=scrC(e.x,e.y,e.sz),b=scrC(to.x,to.y,to.sz),off=-T*.35;h+=`<line x1="${a.x}" y1="${a.y+off}" x2="${b.x}" y2="${b.y+off}" marker-end="url(#ia)"/>`}
  svg.querySelectorAll('line').forEach(l=>l.remove());svg.insertAdjacentHTML('beforeend',h)}
