/* Title menu, dev menu and start() */

const titleEl=document.createElement('div');titleEl.className='title';titleEl.hidden=true;document.body.appendChild(titleEl);
/* TITLE_MULTI: a maybe — two smaller crystals either side, with more veins between them */
let TITLE_MULTI=false;
/* TITLE_CRYSTAL: the big crystal and its glowing veins behind the menu (off for now while the title is being reworked) */
const TITLE_CRYSTAL=false;
function titleVeins(srcs=[[50,1]]){/* branching veins from each crystal's foot, drawn as SVG so they can pulse */
  let s=1;const r=()=>{s=(s*16807)%2147483647;return s/2147483647},paths=[];
  const grow=(x,y,a,len,d)=>{let pts=[[x,y]];for(let i=0;i<6;i++){a+=(r()-.5)*.7;x+=Math.cos(a)*len/6;y+=Math.sin(a)*len/6*.55;pts.push([x,y])}
    paths.push({d:'M'+pts.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L'),w:Math.max(.12,.55-d*.14),o:1-d*.2});if(d<3)for(let k=0;k<2;k++)if(r()<.75)grow(x,y,a+(r()-.5)*1.4,len*.62,d+1)};
  for(const[ox,wt]of srcs){const n=Math.round(9*wt);for(let k=0;k<n;k++){const a=Math.PI*(k/Math.max(1,n-1))+(r()-.5)*.25;grow(ox,70,a+(a<Math.PI/2?-.15:.15),(34+r()*14)*(.6+wt*.4),wt<1?1:0)}
    for(let k=0;k<Math.round(4*wt);k++)grow(ox,70,Math.PI/2+(r()-.5)*2.4,26*wt,1)}
  return`<svg class="tveins" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="vglow"><feGaussianBlur stdDeviation=".6"/></filter></defs>
    <g fill="none" stroke-linecap="round">${paths.map(q=>`<path d="${q.d}" stroke="#2a0610" stroke-width="${(q.w*2.2).toFixed(2)}" opacity="${q.o.toFixed(2)}"/>`).join('')}</g>
    <g class="vlit" fill="none" stroke-linecap="round" filter="url(#vglow)">${paths.map((q,i)=>`<path d="${q.d}" stroke="#ff3a4a" stroke-width="${q.w.toFixed(2)}" opacity="${(q.o*.9).toFixed(2)}" style="animation-delay:${(i%7)*.4}s"/>`).join('')}</g>
    <g fill="none" stroke-linecap="round">${paths.map(q=>`<path d="${q.d}" stroke="#ffb0b8" stroke-width="${(q.w*.35).toFixed(2)}" opacity="${(q.o*.6).toFixed(2)}"/>`).join('')}</g></svg>`}
/* the game's title; add more entries to pick one at random each load (old working titles kept below) */
const TITLE_NAMES=[
  '<span class="tthe tthe-top">The</span><span>Crystal</span><span class="tco">Vanguard</span>',
  // '<span class="tthe tthe-top">The</span><span>Gemrot</span><span class="tco">Company</span>',
  // '<span>Break</span><span class="tthe">the</span><span>Blight</span>',
  // '<span class="tone">Shardbreakers</span>'
],TITLE_NAME=TITLE_NAMES[Math.floor(Math.random()*TITLE_NAMES.length)];
function titleMenu(items){
  return new Promise(res=>{
    /* wide screens: title and menu on the left, the crystal on the right; narrow: stacked with the crystal behind */
    const wide=innerWidth>=900,cx=wide?64:50,extra=TITLE_MULTI?(wide?[[34,.55],[90,.45]]:[[18,.5],[84,.45]]):[];
    const crys=TITLE_CRYSTAL?`${titleVeins([[cx,1],...extra.map(([x])=>[x,.6])])}${extra.map(([x,k])=>`<img class="tcrys sm" src="${titleCrystalArt()}" alt="" style="left:${x}%;--k:${k}">`).join('')}<img class="tcrys" src="${titleCrystalArt()}" alt="" style="left:${cx}%">`:'';
    titleEl.innerHTML=`<div class="tsky"></div>${crys}<div class="tembers">${Array.from({length:34},(_,i)=>`<i class="${i%3?'':'sh'}" style="left:${(i*37+11)%100}%;animation-delay:${((i*0.73)%7).toFixed(2)}s;animation-duration:${(6+(i%6)*1.3).toFixed(1)}s;--dx:${(i%2?1:-1)*(10+(i*7)%40)}px"></i>`).join('')}</div>
    <div class="tcol"><div class="tlogo"><h1 class="tname">${TITLE_NAME}</h1></div>
    <nav class="tmenu">${items.map(([k,l])=>`<button type="button" data-t="${k}">${l}</button>`).join('')}</nav></div>`;
    titleEl.hidden=false;
    titleEl.onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;sfx('select');res(b.dataset.t)};
  });
}
$('#btnEnd').addEventListener('click',async()=>{if(busy||over||phase!=='player'||!modalEl.hidden)return;if(ui!=='idle')cancelMove();
  const left=state.units.filter(u=>u.team==='p'&&!u.acted).length;
  const m=await modal(`<h2>End your turn?</h2><p>${left?`${left} unit${left>1?'s have':' has'} not moved yet.`:'Every unit has moved.'}</p><div class="mbtns"><button type="button" data-m="no">No</button><button class="go" type="button" data-m="end">Yes, end turn</button></div>`);
  if(m==='end'&&!busy&&!over&&phase==='player')enemyPhase()});
$('#btnDanger').addEventListener('click',()=>{danger=!danger;render();if(danger)tip('danger','Danger zone','Red tiles are where enemies can strike next turn. Click a tile, or move a unit onto one, to see which enemies they are.')});
/* the cog: options from anywhere (not while a dialog is open or a fight is playing out) */
$('#cog').addEventListener('click',()=>{if(!modalEl.hidden)return;const screen=[...document.querySelectorAll('.nmap,.tav')].some(e=>!e.hidden);if(busy&&!screen&&titleEl.hidden)return;sfx('tick');optionsMenu(!titleEl.hidden)});
/* view the act map mid-battle, then return to the fight */
$('#btnMap').addEventListener('click',()=>{if(!busy&&modalEl.hidden&&run&&run.map)mapScreen('Back to the battle')});
$('#btnDev').addEventListener('click',()=>{if(!busy&&!over&&modalEl.hidden)devMenu()});
/* Dev mode: win the current battle straight away. */
/* dev: +1 level mid-fight, for balance testing. Allies roll their growths (like a level-up, no modal or ascension);
   monsters regrow from their FOE growths; bosses (no growths) get +2 HP and +1 to their other non-zero stats */
function devLvUp(u){
  if(u.team==='p'){if(u.lv>=20)return;u.lv++;const g=rollGains(u);for(const s in g){if(s==='hp'){u.maxhp++;u.hp++}else u[s]++}return}
  const t=FOE[u.cls];u.lv++;
  ST.forEach((s,i)=>{const d=t?Math.floor(t.g[i]*(u.lv-1))-Math.floor(t.g[i]*(u.lv-2)):s==='hp'?2:u[s]>0?1:0;
    if(s==='hp'){u.maxhp+=d;u.hp+=d}else u[s]+=d});
}
async function devMenu(){
  for(;;){
    const side=t=>state.units.filter(u=>u.team===t&&u.hp>0&&!u.summon),avg=us=>us.length?(us.reduce((a,u)=>a+u.lv,0)/us.length).toFixed(1):'-';
    const m=await modal(`<div class="eyebrow">Dev mode</div><h2>Testing</h2><p>${run?seedTag(run.seed):'Seed -'}. Allies avg Lv ${avg(side('p'))} · Enemies avg Lv ${avg(side('e'))}</p>
      <div class="mbtns"><button type="button" data-m="lvP">Allies +1 Lv</button><button type="button" data-m="lvE">Enemies +1 Lv</button></div>
      <div class="mbtns"><button type="button" data-m="close">Close</button><button class="go" type="button" data-m="win">Win this battle</button></div>`);
    if(m==='lvP'||m==='lvE'){side(m==='lvP'?'p':'e').forEach(devLvUp);sfx('ding');render();continue}
    if(m==='win'){cancelMove();over='win';render();winScreen()}
    return}
}
/* map preview for tools/map-editor.html: it shows index.html?preview in an iframe and posts {map,h,v,start,biome}.
   The map is drawn exactly as in a battle (no units), deploy tiles highlighted; the camera stays put between edits */
function previewMode(){
  document.body.classList.add('preview');let first=true;
  /* fit the whole map (the game's initCam zooms in on small screens and centres on a unit) */
  initCam=()=>{cam.s=fitS();centerOn((MW-1)/2,(MH-1)/2,false)};renderPanel=()=>{};/* no side panel */
  addEventListener('message',e=>{const d=e.data;if(!d||!d.map)return;
    run={seed:1,n:1,uid:1,roster:[],act:d.biome==='heart'?3:1,asc:0,relics:[],rr:{},biomes:[d.biome,d.biome],gold:0,meals:[]};
    BATTLE={biome:d.biome,goal:'rout',map:d.map,h:d.h,v:d.v,d:d.d,start:d.start||[],foes:()=>[]};
    const keep={...cam};setMap();state={turn:1,units:[]};phase='player';clearSel();
    /* deploy tiles shown like a move range */moveSet=new Set(BATTLE.start.map(([x,y])=>key(x,y)));fringe=new Set();ui='move';buildBoard();render();
    if(first){initCam();first=false}else{Object.assign(cam,keep);applyCam(false)}});
  parent.postMessage({previewReady:1},'*');
}
function start(data){
  if(/[?&]preview\b/.test(location.search)){previewMode();return}
  loadProf();
  try{const o=JSON.parse(localStorage.getItem(OPTS));if(o){settings=Object.assign(settings,o);if(!settings.tipsV2){settings.tips=false;settings.tipsV2=1;saveOpts()}}}catch(_){}
  if(data&&data.run&&data.state){restore(data);return}
  /* A throwaway battle sits behind the title screen, with 3 of the starting cast. */
  seedRng(7);run={seed:7,n:1,uid:1,roster:[]};run.roster=shuffle(CAST.filter(c=>c.joins==='start')).slice(0,3).map(c=>castUnit(c.id,1));BATTLE=genBattle(1);setupBattle(run.roster);run=null;
  titleScreen();
}
window.claude?.hot?.snapshot?.(()=>({state,chStart,run,def:BATTLE,rng:rngS}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});

/* PNG art (art/<key>.png, see art() in 03-art.js) */
function titleCrystalArt(){return art('title/crystal')}

/* stop the browser's image drag (the ghost copy you can pull off scene backdrops); CSS covers Chrome/Safari, this covers Firefox */
document.addEventListener('dragstart',e=>{if(e.target&&e.target.tagName==='IMG')e.preventDefault()});
