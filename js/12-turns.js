/* Player actions, fights, enemy AI and the turn loop */
/* ================= TURN FLOW ================= */

/* ==================================================================
   SELECTING AND MOVING: select a unit, show its reach, click to move
   ================================================================== */
function clearSel(){sel=null;moveSet=null;fringe=null;targets=[];pending=null;inspect=null;itemSel=null;abSel=null;abT=null;aimSet=null}
/* selecting a unit opens its command menu; Move is one of the options (not the default) */
function select(u){clearSel();sel=u.id;origin={x:u.x,y:u.y};moveSet=reach(u);fringe=fringeOf(u,moveSet);ui='menu';render()}
const movedSel=u=>!!origin&&(u.x!==origin.x||u.y!==origin.y);
function cancelMove(){const u=sel&&byId(sel);if(u&&u.canto){u.canto=0;finishAction();return}/* skipping the move after acting */if(u&&origin){u.x=origin.x;u.y=origin.y}clearSel();ui='idle';render()}
function freeNear(x,y,taken,u){const seen=new Set([key(x,y)]),q=[[x,y]];
  while(q.length){const[cx,cy]=q.shift(),k=key(cx,cy),c=u?mcost(u,cx,cy):decorBlocks(cx,cy)?99:ter(cx,cy).c;if(c<99&&!taken.has(k))return{x:cx,y:cy};
    for(const[dx,dy]of DIRS){const nx=cx+dx,ny=cy+dy,nk=key(nx,ny);if(nx<0||ny<0||nx>=MW||ny>=MH||seen.has(nk))continue;seen.add(nk);q.push([nx,ny])}}
  return{x,y}}
function afterMove(u){
  openChest(u);
  /* always the command menu after moving: Attack / Heal are options in it, not the default */
  ui='menu';
  render();
}
function openConfirm(t){pending=t;const u=byId(sel);if(tmode==='atk')pendW=wpnsAt(u,man(u,t),t)[0];ui='confirm';render();
  if(tmode==='atk')tip('forecast','Battle forecast','This shows damage, hit chance and crit chance for both sides. A gold Effective chip means a hit deals double weapon might. Click the enemy again, or press Attack, to strike.');}
function bestApproach(u,o){
  let best=null,bs2=-1e9;
  for(const k of moveSet){const[x,y]=k.split(',').map(Number),d=Math.abs(x-o.x)+Math.abs(y-o.y);if(!wpnsAt({...u,x,y},d,o).length)continue;
    const s=(x===origin.x&&y===origin.y?100:0)+ter(x,y).av-(Math.abs(x-origin.x)+Math.abs(y-origin.y));if(s>bs2){bs2=s;best={x,y}}}
  return best;
}

/* the best tile in reach to heal ally o from (staying put if possible) */
function healApproach(u,o){
  let best=null,bs2=-1e9;
  for(const k of moveSet){const[x,y]=k.split(',').map(Number);if(spiritFor({...u,x,y},o)<0)continue;
    const s=(x===origin.x&&y===origin.y?100:0)+ter(x,y).av-(Math.abs(x-origin.x)+Math.abs(y-origin.y));if(s>bs2){bs2=s;best={x,y}}}
  return best;
}

/* ==================================================================
   TAPS ON THE MAP: what a click does in each ui state (idle, move, menu, target, confirm)
   ================================================================== */
function tap(x,y){
  if(busy||over||phase!=='player'||!modalEl.hidden)return;
  const o=unitAt(x,y),k=key(x,y);
  if(ui==='move'){
    const u=byId(sel);
    /* moving after acting: a tile in reach moves there, anywhere else stays put. Either way the unit is done */
    if(u.canto){if(moveSet.has(k)&&(x!==u.x||y!==u.y)){stepSfx(u,x,y);u.x=x;u.y=y}u.canto=0;finishAction();return}
    if(moveSet.has(k)){stepSfx(u,x,y);u.x=x;u.y=y;if(u.tumbled){u.tumbled=0;fringe=null}afterMove(u);return}
    if(o&&o.team==='e'&&fringe.has(k)){const t=bestApproach(u,o);if(t){if(t.x!==u.x||t.y!==u.y)stepSfx(u,t.x,t.y);u.x=t.x;u.y=t.y;targets=atkTargets(u);tmode='atk';openConfirm(o);return}}
    if(o&&o.team==='p'&&o!==u&&o.hp<o.maxhp&&staffIdx(u)>=0){const t=healApproach(u,o);if(t){if(t.x!==u.x||t.y!==u.y)stepSfx(u,t.x,t.y);u.x=t.x;u.y=t.y;targets=healTargets(u);tmode='heal';openConfirm(o);return}}
    if(o&&o.team==='p'&&!o.acted&&o!==u){cancelMove();select(o);return}
    cancelMove();return;
  }
  if(ui==='aim'){abTap(x,y);return}
  if(ui==='menu'||ui==='items'||ui==='abil'){const u=byId(sel);if(ui==='menu'&&o&&o.team==='p'&&!o.acted&&o!==u&&!movedSel(u)){select(o);return}cancelMove();return}
  if(ui==='target'||ui==='confirm'){const t=targets.find(t=>x>=t.x&&y>=t.y&&x<t.x+(t.sz||1)&&y<t.y+(t.sz||1));/* any tile of a 2×2 boss counts */
    if(t&&ui==='confirm'&&t===pending){act(tmode==='heal'?'doheal':'attack-go');return}
    if(t){sfx('select');openConfirm(t)}else{pending=null;ui='menu';render()}return}
  clearSel();
  if(o&&o.team==='p'&&!o.acted){sfx('select');select(o);return}
  if(o){sfx('select');inspect=o;moveSet=reach(o);fringe=fringeOf(o,moveSet);ui='idle';render();return}
  const t=ter(x,y);
  terInfo=`<div class="ch"><b>${t.n}</b><span>Terrain · Height ${hOf(x,y)}</span></div><p class="hint">${t.c>=99?'Impassable.':'Move cost '+t.c+'.'}${t.df?' +'+t.df+' Def.':''}${t.av?' +'+t.av+' Avoid.':''}</p>`;
  threatTile=k;terInfo+=threatLine(k);ui='terrain';render();
}

/* ==================================================================
   ENDING AN ACTION: commit the move, finish, prompt to end the turn
   ================================================================== */
function commit(){const u=byId(sel);if(u){u.acted=true;lastActor=u.id}}/* lastActor stays in colour while its move plays out */
let lastActor=null;
/* act, then move: a unit that acts without moving first can still move afterwards, with its full movement (u.canto).
   still = it hadn't moved when it acted. A unit that moved first, was moved by its action, acts again (Momentum, free
   abilities) or fell is done */
const stillAt=u=>!!(u&&origin&&u.x===origin.x&&u.y===origin.y);
function afterAct(u,still){
  if(over)return;
  if(still&&stillAt(u)&&u.hp>0&&u.acted&&!u.stone&&phase==='player'){/* stillAt again: not if the action moved it (Leap, Charge, Hit and Run) */clearSel();sel=u.id;origin={x:u.x,y:u.y};moveSet=reach(u);fringe=new Set();u.canto=1;ui='move';render();
    tip('canto','Move after acting','A unit that acts before moving can still move afterwards. Click a blue tile to move, or anywhere else to stay.');return}
  finishAction()}
function finishAction(){clearSel();ui='idle';render();checkEnd();if(over)return;saveGame();promptEnd()}
/* once every unit has moved and acted, the enemy phase starts by itself */
function promptEnd(){setTimeout(()=>{
  if(phase!=='player'||over||busy||!modalEl.hidden||!state.units.filter(u=>u.team==='p').every(u=>u.acted))return;
  enemyPhase()},450)}

/* ==================================================================
   CHARTS: the effective-damage chart
   ================================================================== */
/* the effective-damage chart: pictures, not paragraphs. Each row: what it is → what beats it */
function effChart(){
  const ic=k=>`<img src="${icon(k)}" alt="${IT[k].n}" title="${IT[k].n}">`,tg=t=>`<img src="${tagArt(t)}" alt="">`;
  /* every monster type in the game (not the cast's classes, villagers or the Sage), for the hover lists */
  const mons=Object.keys(CLS).filter(k=>!k.startsWith('G.')&&!['Villager','Sage'].includes(k));
  const names=f=>[...new Set(mons.filter(f).map(k=>CLS[k].n))].sort();
  /* one row per kind of attack: what it is ×2 against (types, plus single monsters weak to that element) and who resists it (½) */
  const rows=[[['warHammer'],null,['armoured']],[['huntingSpear','shortBow','longbow','yewGreatbow','horseBow','rapidBow'],null,['beast']],[['giantslayer'],null,['colossal']],
    [['dawnSigil','holySword'],'light',['infernal']],[['fireSigil'],'fire',['plant','ice']],[['stormSigil'],'lightning',['ooze']],[['frostSigil'],'ice',['scaled']]];
  const row=([ws,el,tags])=>{const ts=tags.map(t=>t==='colossal'?['Every 2×2 or 3×3 boss']:names(k=>tagsOf({cls:k}).includes(t))).flat(),
      wk=el?names(k=>weakOf({cls:k}).includes(el)&&!ts.includes(CLS[k].n)):[],rs=el?names(k=>resOf({cls:k}).includes(el)):[];
    return`<div class="ec-r"><div class="ec-w">${ws.map(ic).join('')}${el?`<b>${{light:'Light',fire:'Fire',lightning:'Lightning',ice:'Ice'}[el]}</b>`:''}</div><span class="ec-a">▶<em>×2</em></span>
      <div class="ec-t">${tags.map(t=>`<span class="ec-tag">${tg(t)}<b>${TAGS[t].n}</b></span>`).join('')}${wk.length?`<span class="ec-sk ec-wk">${wk.join(', ')}</span>`:''}</div>
      <p class="ec-list"><b>×2:</b> ${[...ts,...wk].join(', ')||'None'}${rs.length?` · <b>½ (resists):</b> ${rs.join(', ')}`:''}</p></div>`};
  return modal(`<div class="eyebrow">Effective damage</div><h2>What beats what</h2>
    <div class="ec">${rows.map(row).join('')}</div>
    <p class="hint">Effective hits multiply weapon might; a resisted element deals half damage. Hover a row to see every monster it covers.</p>
    <div class="mbtns"><button class="go" type="button" data-m="ok">Close</button></div>`);
}


/* ==================================================================
   COMMAND MENU ACTIONS: everything the buttons do (attack, heal, items, trade, wait…)
   ================================================================== */
async function act(a){
  const u=sel&&byId(sel);
  if(a.startsWith('sheet:')){openSheet(byId(a.slice(6)));return}
  if(a==='chart'){effChart();return}
  if(a==='cancel'){sfx('cancel');cancelMove();return}
  if(a==='abil'||a.startsWith('ab:')||a==='abuse'){await abAct(u,a);return}
  if(a==='menu'){pending=null;targets=[];itemSel=null;ui='menu';render();return}
  if(a==='move'){pending=null;targets=[];ui='move';render();return}
  if(a==='attack'){targets=atkTargets(u);tmode='atk';pending=null;ui='target';render();return}
  if(a==='heal'){targets=healTargets(u);tmode='heal';pending=null;ui='target';render();return}
  if(a==='back'){sfx('cancel');pending=null;ui='target';render();return}
  if(a==='items'){itemSel=null;ui='items';render();return}
  if(a==='trade'){busy=true;await tradeWith(u);busy=false;render();return}
  if(a.startsWith('item:')){itemSel=+a.slice(5);render();return}
  if(a==='equip'){sfx('equip');const it=u.items.splice(itemSel,1)[0];u.items.unshift(it);itemSel=0;render();return}
  if(a==='wprev'||a==='wnext'){const l=wpnsAt(u,man(u,pending),pending),i=l.indexOf(pendW);pendW=l[(i+(a==='wnext'?1:l.length-1))%l.length];render();return}
  if(a==='wait'){commit();finishAction();return}
  if(a==='lever'){if(!leverNear(u))return;commit();pullLever(u);finishAction();return}
  if(a==='summon'){if(!canSummon(u))return;const still=stillAt(u);commit();doSummon(u);afterAct(u,still);return}
  if(a==='use'){const still=stillAt(u);commit();const it=u.items[itemSel],amt=Math.min(salveAmt(it.k),u.maxhp-u.hp);u.hp+=amt;it.u--;if(it.u<=0)u.items.splice(itemSel,1);pop(u,'+'+amt,'heal');if(u.psn){u.psn=0;pop(u,'Cured','heal')}afterAct(u,still);return}
  if(a==='doheal'){const still=stillAt(u);commit();const t=pending,si=spiritFor(u,t),w=IT[u.items[si].k],amt=Math.min(w.amt,t.maxhp-t.hp);if(u.cast){mapPose(u,'swing',t);await sleep(D(280))}/* raise the staff, then heal */t.hp+=amt;if(w.regen)addSt(t,'regen',3);if(!endless(u.items[si].k)){u.items[si].u--;if(u.items[si].u<=0){toast(w.n+' shattered');u.items.splice(si,1)}}pop(t,'+'+amt,'heal');healFx(t);sfx('heal');clearSel();ui='idle';busy=true;render();if(u.cast){mapPose(u,'swing',t);setTimeout(()=>mapPose(u,'idle'),D(600))}
    const g=gainExp(u,Math.round(15*EXP_RATE));await showExp(u,g);if(g&&g.gains)await levelUp(u,g);busy=false;afterAct(u,still);return}
  if(a==='attack-go'){const still=stillAt(u);commit();const t=pending,it=u.items.splice(pendW,1)[0];u.items.unshift(it);clearSel();ui='idle';await fight(u,0,t);if(still&&u.acted){afterAct(u,still);return}saveGame();promptEnd();return}
}

/* ==================================================================
   COMBAT: resolve a fight, play it, then EXP, item use, poison and other after-effects
   ================================================================== */
async function fight(a,ai,d){
  busy=true;render();if(ensureVisible(d.x,d.y))await sleep(380);
  const res=resolve(a,ai,d);
  /* Refreeze: a fire hit stops regeneration next turn */
  {const el=(u,i)=>i>=0&&u.items[i]?(IT[u.items[i].k]||{}).el:null;for(const e of res.ev)if(e.dmg>0){const[by,i,t]=e.by==='a'?[a,ai,d]:[d,res.f.di,a];if(el(by,i)==='fire')t.scorched=1}}
  await quickPlay(a,d,res);
  a.hp=res.hpA;d.hp=res.hpD;
  for(const u of[a,d])haloSave(u);
  for(const u of[a,d])if(u.team==='p'&&u.hp<=0&&R('phoenix')&&!run.phx){u.hp=Math.min(10,u.maxhp);run.phx=1;pop(u,'Phoenix!','heal');sfx('heal');toast(`The Phoenix Feather saves ${u.name}`)}
  for(const[u,i,n]of[[a,ai,res.used.a],[d,res.f.di,res.used.d]]){if(i<0||!n)continue;const it=u.items[i];if(endless(it.k))continue;it.u-=n;if(it.u<=0){u.items.splice(i,1);sfx('broke');toast(`${u.name}'s ${IT[it.k].n} shattered`)}}
  const p=a.team==='p'?a:d.team==='p'?d:null,o=p===a?d:a;
  for(const e of res.ev)if(e.psn){const t=e.by==='a'?d:a;if(t.team==='p'&&M('soup'))continue;if(t.hp>0){t.psn=3;sfx('poison');poisonFx(t);pop(t,'Poisoned','crit')}}
  for(const e of res.ev)if(e.sts){const t=e.by==='a'?d:a,by=e.by==='a'?a:d;if(t.hp>0)for(const[k,n]of e.sts){if(stImmune(t,k))continue;addSt(t,k,n,by);pop(t,STATUS[k].n,'crit')}}
  for(const e of res.ev)if(e.stone){const t=e.by==='a'?d:a;if(t.hp>0&&!stImmune(t,'stone')){t.stone=1;pop(t,'Stone!','crit');sfx('earth');toast(`${t.name} is turned to stone and loses ${t.team==='p'?'their':'its'} next turn`)}}
  /* a summon's EXP goes to the unit that summoned it */
  const ep=p&&p.summon?state.units.find(x=>x.id===p.owner&&x.hp>0):p;
  if(p&&p.hp>0&&ep&&!o.wall){const dealt=res.ev.some(e=>(e.by==='a')===(p===a)&&e.dmg>0);const g=gainExp(ep,Math.min(100,Math.round(expFor(ep,o,dealt,o.hp<=0)*EXP_RATE*(R('tome')?1.5:1)*(has(ep,'quickStudy')?2:1))));if(ep!==p&&g)toast(`${ep.name} gains ${g.amt} EXP`);await showExp(ep,g);if(g&&g.gains)await levelUp(ep,g)}
  if(p&&o.hp<=0&&p.hp>0&&R('fang')){const h=Math.min(5,p.maxhp-p.hp);if(h){p.hp+=h;pop(p,'+'+h,'heal')}}
  if(p&&o.hp<=0&&p.hp>0)/* enemy drops go to the spoils: after the win the Found picker asks who takes each one */
    for(const it of o.items.filter(i=>i.d)){(state.loot=state.loot||[]).push(it.k);sfx('item');notify(`${IT[it.k].n} dropped`,'Added to the spoils: choose who takes it after the fight.',icon(it.k))}
  if(p&&o.hp<=0&&p.hp>0&&o.team==='e'&&!o.summon)dropGold();
  if(a.hp>0&&d.hp<=0&&a.team==='p'&&phase==='player'&&has(a,'momentum')&&a.gf!==state.turn){a.gf=state.turn;a.acted=false;pop(a,'Momentum!','heal')}
  /* Cleave: enemies next to his target take 3 damage (never lethal) */
  if(a.hp>0&&has(a,'cleave'))for(const o of state.units)if(o!==d&&o.hp>1&&hostile(o,a)&&man(o,d)===1){const h=Math.min(3,o.hp-1);o.hp-=h;pop(o,'-'+h,'crit')}
  if(a.hp>0&&has(a,'hitAndRun')&&man(a,d)===1){let best=null,bd=-1;for(const[dx,dy]of DIRS){const x=a.x+dx,y=a.y+dy;if(x<0||y<0||x>=MW||y>=MH||unitAt(x,y)||mcost(a,x,y)>=99||!canStep(a,a.x,a.y,x,y))continue;
    const dd=Math.min(99,...state.units.filter(o=>hostile(o,a)&&o.hp>0).map(o=>man(o,{x,y})));if(dd>bd){bd=dd;best={x,y}}}if(best&&bd>1){a.x=best.x;a.y=best.y}}
  /* a fire hit on someone standing in acid sets the pool off */
  {const el=(u,i)=>i>=0&&u.items[i]?(IT[u.items[i].k]||{}).el:null,ts=[];for(const e of res.ev)if(e.dmg>0){const[by,i,t]=e.by==='a'?[a,ai,d]:[d,res.f.di,a];if(el(by,i)==='fire')ts.push([t.x,t.y])}if(ts.length)acidBoom(ts)}
  render();if(a.hp<=0||d.hp<=0)await sleep(380);
  state.units=state.units.filter(u=>u.hp>0);busy=false;render();checkEnd();
}

/* ==================================================================
   GOALS AND WIN/LOSS: rout, boss, defend, protect; checkEnd() after every action
   ================================================================== */
const foesLeft=()=>state.units.filter(u=>u.team==='e'&&u.hp>0).length;
function goalWon(){const c=BATTLE,g=c.goal||'boss';
  if(g==='rout')return foesLeft()===0;
  if(g==='defend')return state.turn>c.turns;
  return!state.units.some(u=>u.boss)}
function goalText(){const c=BATTLE,g=c.goal||'boss',b=state.units.find(u=>u.boss);
  if(g==='rout')return`Rout the enemy <span class="on">${foesLeft()} left</span>${c.avalanche?` · <span class="on">${avRow()<0?`Avalanche on turn ${AV_START}`:'Avalanche coming down'}</span>`:''}`;
  if(g==='defend')return`Hold out for ${c.turns} turns <span class="on">turn ${Math.min(state.turn,c.turns)} of ${c.turns}</span>`;
  return`Defeat ${b?b.name:'the boss'}`}
function goalShort(){const c=BATTLE,g=c.goal||'boss',b=state.units.find(u=>u.boss);
  if(g==='rout')return`Rout · ${foesLeft()} left`;
  if(g==='defend')return`Hold · turn ${Math.min(state.turn,c.turns)}/${c.turns}`;
  return`Defeat ${b?b.name.replace(/^(The|Captain|Matron) /,'').replace(/ the .*/,''):'boss'}`}
/* ---- sleepers (maps with sleepers:1, one battle map per region): a cluster of up to 3 foes (the furthest from the squad and its
   nearest) spawns together and stays still until one of your units comes within SLEEP_RANGE of any of them or one is hurt: then all
   wake together. Checked at the start of each enemy phase. Nothing marks them. */
const SLEEP_RANGE=6;
function sleepSetup(){if(!BATTLE||BATTLE.goal!=='rout'||!BATTLE.sleepers)return;
  const ps=state.units.filter(u=>u.team==='p'),es=state.units.filter(u=>u.team==='e'&&!u.wall&&!u.boss&&!u.elder&&!(u.sz>1));if(es.length<3)return;
  const far=u=>Math.min(...ps.map(p=>man(p,u))),a=es.reduce((x,y)=>far(y)>far(x)?y:x),near=es.filter(u=>u!==a).sort((x,y)=>man(a,x)-man(a,y)).slice(0,Math.min(2,es.length-2));
  const taken=new Set(state.units.filter(u=>!near.includes(u)).map(u=>key(u.x,u.y)));
  for(const u of near){const p=freeNear(a.x,a.y,taken,u);u.x=p.x;u.y=p.y;taken.add(key(p.x,p.y))}
  for(const u of[a,...near])u.sleep=1}
function wakeCheck(){const zs=state.units.filter(u=>u.sleep&&u.hp>0);if(!zs.length)return;
  if(zs.some(z=>z.hp<z.maxhp||state.units.some(p=>p.team==='p'&&p.hp>0&&!p.wall&&man(p,z)<=SLEEP_RANGE))){zs.forEach(z=>{z.sleep=0});toast('Enemies stir nearby!')}}
/* ---- bonus objectives: one in each normal battle; doing it pays BONUS_GOLD after the win ----
   elite: in an Elite fight, defeat its Elder by the end of turn BONUS_TURN. break: on maps with crystals or vases, break every one.
   Kept in state, so restarting the fight resets it. */
const BONUS_GOLD=20,BONUS_TURN=4,BREAKABLE=['AmethystCrystal','Vase','WardCrystal'];
function bonusSetup(){if(!BATTLE||BATTLE.goal!=='rout')return;
  const e=state.units.find(u=>u.elder);if(e){state.bonus={k:'elite',id:e.id,name:e.name,by:BONUS_TURN};return}
  if(state.units.some(u=>BREAKABLE.includes(u.cls)))state.bonus={k:'break'}}
const bonusLeft=()=>state.units.filter(u=>BREAKABLE.includes(u.cls)&&u.hp>0).length;
function bonusState(){const b=state&&state.bonus;if(!b)return null;if(b.done)return'done';if(b.failed)return'failed';
  if(b.k==='break'){if(bonusLeft())return'open'}
  else{if(state.units.some(u=>u.id===b.id&&u.hp>0))return state.turn>b.by?(b.failed=1,'failed'):'open';if(state.turn>b.by)return(b.failed=1,'failed')}
  b.done=1;toast(`Bonus done: +${BONUS_GOLD} gold after the fight`);return'done'}
function bonusShort(){const s=bonusState();if(!s)return'';const b=state.bonus;
  const what=b.k==='break'?`Break every crystal and vase${s==='open'?` <span class="on">${bonusLeft()} left</span>`:''}`:`Defeat ${b.name} by turn ${b.by}`;
  return s==='done'?`${what} <span class="ok">✓ +${BONUS_GOLD} gold</span>`:s==='failed'?`<s>${what}</s> <span class="on">missed</span>`:what}
/* ---- what the magma or avalanche does next turn: its tiles are marked on the map (hazardTiles) and named in the goal box ---- */
/* next turn's avalanche column: marked red */
function avTiles(){const s=new Set();if(!BATTLE||!state||!BATTLE.avalanche)return s;const i=avRow()+1,x=avCol(i);
  if(i>=0&&x<=avLast())for(let y=0;y<MH;y++){const tt=TER[MAP[y][x]];if(tt&&!tt.v)s.add(key(x,y))}return s}
function hazardTiles(){const s=new Set();if(!BATTLE||!state)return s;const t=state.turn;
  if(BATTLE.rising){const L=magmaLevel(t+1),now=magmaLevel(t);if(L>now){const m=magmaMap(BATTLE.orig,BATTLE.h,L,BATTLE.magmaSafe);m.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='l'&&MAP[y][x]!=='l')s.add(key(x,y))}))}}
  return s}
function hazardText(){if(!BATTLE)return'';const t=state.turn;
  if(BATTLE.avalanche){const i=avRow()+1,x=avCol(i);if(i<0)return`Avalanche from the left <span class="on">in ${-i+1} turns</span>`;if(x<=avLast())return`Avalanche buries column ${x+1} <span class="on">next turn (marked red)</span>`;return'Avalanche over'}
  if(BATTLE.rising){const L=magmaLevel(t+1),now=magmaLevel(t);
    if(L>now)return`Magma rises <span class="on">next turn (marked)</span>`;
    if(L<now)return now<=0?'Magma drains next turn <span class="on">chest revealed</span>':`Magma sinks <span class="on">next turn</span>`;
    let n=1;while(magmaLevel(t+n)===now&&n<20)n++;return now<0?`Crater clear <span class="on">magma back in ${n} turns</span>`:''}
  return''}
function loseText(){return BATTLE.villager?'Every unit falls, or the villager does':BATTLE.guards?'Every unit falls, or a Keep Crystal is destroyed':'Every unit falls'}
function checkEnd(){if(over)return;
  if(!state.units.some(u=>u.team==='p'&&!u.summon)||BATTLE.villager&&!state.units.some(u=>u.villager&&u.hp>0)||BATTLE.guards&&state.units.filter(u=>u.guard&&u.hp>0).length<BATTLE.guards){over='lose';render();loseScreen();return}
  if(goalWon()){over='win';render();winScreen()}}

/* ==================================================================
   REINFORCEMENTS AND PHASE START: waves and healing at the start of a phase
   ================================================================== */
function spawnWaves(t){const w=BATTLE.waves;if(!w||!w[t])return;const bo=state.units.find(u=>u.boss&&u.team==='e'&&u.id==='boss');
  const fs=typeof w[t]==='function'?w[t]():w[t].filter(d=>!d.ifBoss||bo).map((d,i)=>{const u=act2Up(mkMon(d.c,d.lv));u.id=`w${t}_${i}`;u.x=d.ifBoss?bo.x:d.x;u.y=d.ifBoss?bo.y:d.y;return u});
  if(!fs.length)return;const taken=new Set(state.units.filter(u=>u.hp>0).flatMap(u=>cellsOf(u.x,u.y,u.sz).map(c=>key(...c))));
  for(const f of fs)f.fresh=1;/* reinforcements can't attack on the enemy phase after they arrive */
  for(const f of fs){const p=freeNear(f.x,f.y,taken,f);f.x=p.x;f.y=p.y;taken.add(key(p.x,p.y));state.units.push(f)}render();toast(bo&&BATTLE.waves[t][0]?.ifBoss?BATTLE.summonTxt||`${bo.name} raises the dead!`:BATTLE.waveTxt||'Enemy reinforcements!')}
/* Refreeze: Ice Golems regain 3 HP at the start of their turn, unless fire hit them since their last turn or they are burning */
function refreeze(){for(const u of state.units){if(u.hp<=0||pasOf(u)!=='refreeze')continue;u.noRegen=!!(u.scorched||hasSt(u,'burn'));u.scorched=0;if(u.hp>=u.maxhp)continue;
  if(u.noRegen){pop(u,'No regen','miss');continue}const h=Math.min(3,u.maxhp-u.hp);u.hp+=h;pop(u,'+'+h,'heal')}}
/* Klaus's Flame Wall (state.fire: tile -> enemy turns left): 4 damage to an enemy that starts its turn in the fire or moves through it.
   It can kill: the dead are cleared and the fight checked straight away */
const FIRE_DMG=4;
function fireHurt(u){const d=Math.min(FIRE_DMG,u.hp);u.hp-=d;pop(u,'Flame Wall -'+d,'crit');sfx('fire');if(u.hp<=0){render();state.units=state.units.filter(o=>o.hp>0);checkEnd()}}
/* the frog's Acid Pool (state.acid: tile -> {t: enemy turns left, p: which pool}): enemies are Poisoned when it lands on them, when they start
   their turn in it, and when they end their move in it.
   Fire sets a pool off: every enemy standing in it takes ACID_BOOM, and the pool is gone */
const ACID_BOOM=12;
function acidTick(){if(!state.acid)return;for(const u of state.units)if(u.team==='e'&&u.hp>0&&state.acid[key(u.x,u.y)]&&!u.psn){u.psn=3;pop(u,'Poisoned','crit');sfx('poison');poisonFx(u)}}
function acidBoom(ts){if(!state.acid||!ts||!ts.length)return false;const pools=new Set(ts.map(([x,y])=>state.acid[key(x,y)]).filter(Boolean).map(o=>o.p));if(!pools.size)return false;
  const ks=Object.keys(state.acid).filter(k=>pools.has(state.acid[k].p));sfx('fire');shake();
  for(const k of ks){const[x,y]=k.split(',').map(Number),t=tileTop(x,y,vhOf(x,y));if(typeof FX!=='undefined'&&FX.shockwave)fxPlay(FX.shockwave,t.x,t.y+TH/2,{k:1});const u=unitAt(x,y);
    if(u&&u.team==='e'&&u.hp>0){const d=Math.min(ACID_BOOM,u.hp);u.hp-=d;pop(u,'Acid blast -'+d,'crit')}delete state.acid[k]}
  render();if(state.units.some(u=>u.hp<=0)){state.units=state.units.filter(u=>u.hp>0);checkEnd()}return true}
function fireTick(){if(!state.fire)return;for(const u of state.units.slice())if(u.team==='e'&&u.hp>0&&state.fire[key(u.x,u.y)])fireHurt(u)}
/* does the cheapest path from where it stands to (tx,ty) cross a fire tile (its start tile not counted)? */
function fireCrossed(u,tx,ty){if(!state.fire||!Object.keys(state.fire).length)return false;const S=key(u.x,u.y),dist={[S]:0},prev={},q=[[0,u.x,u.y]];
  while(q.length){q.sort((a,b)=>a[0]-b[0]);const[d,x,y]=q.shift();if(x===tx&&y===ty)break;if(d>dist[key(x,y)])continue;
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const c=mcost(u,nx,ny),o=unitAt(nx,ny);if(c>=99||o&&o.team!==u.team)continue;
      const k=key(nx,ny),nd=d+c;if(dist[k]==null||nd<dist[k]){dist[k]=nd;prev[k]=key(x,y);q.push([nd,nx,ny])}}}
  for(let k=key(tx,ty);k&&k!==S;k=prev[k])if(state.fire[k])return true;return false}
function phaseHeal(team){
  for(const u of state.units)if(u.team===team&&u.psn>0){const d=Math.min(2,u.hp-1);if(d>0){u.hp-=d;pop(u,'-'+d,'crit')}u.psn--}
  for(const c of state.units.filter(u=>u.team===team&&has(u,'renewal')))for(const u of state.units)if(u.team===team&&u!==c&&man(u,c)===1&&u.hp<u.maxhp){const a=Math.min(5,u.maxhp-u.hp);u.hp+=a;pop(u,'+'+a,'heal')}
  for(const u of state.units)if(u.team===team&&u.hp>0&&hasSt(u,'regen')&&u.hp<u.maxhp){const a=Math.min(3,u.maxhp-u.hp);u.hp+=a;pop(u,'+'+a,'heal')}/* the Regen Staff */
  if(team==='p'&&R('sprig'))for(const u of state.units)if(u.team==='p'&&u.hp>0&&u.hp<u.maxhp){const n=Math.min(3,u.maxhp-u.hp);u.hp+=n;pop(u,'+'+n,'heal')}
  if(team==='p'&&R('salvebag'))for(const u of state.units)if(u.team==='p'&&u.hp<u.maxhp){const a=Math.min(3,u.maxhp-u.hp);u.hp+=a;pop(u,'+'+a,'heal')}
}

/* ==================================================================
   ENEMY AI: distance field, plan an attack (or close in), then run the enemy phase
   ================================================================== */
function field(ts,u,shut){/* shut: Cracked Walls stay shut (no way through them) */
  const dist={},q=[];for(const p of ts){dist[key(p.x,p.y)]=0;q.push([p.x,p.y])}
  while(q.length){q.sort((a,b)=>dist[key(...a)]-dist[key(...b)]);const[x,y]=q.shift(),d=dist[key(x,y)];
    for(const[dx,dy]of DIRS){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;let c=u?mcost(u,nx,ny):ter(nx,ny).c;if(c>=99&&!shut&&ter(nx,ny).k==='crackwall')c=4;/* a Cracked Wall is a way through, once it's broken */if(c>=99)continue;const nd=d+c,k=key(nx,ny);if(dist[k]===undefined||nd<dist[k]){dist[k]=nd;q.push([nx,ny])}}}
  return dist;
}
const WALL_SHORTCUT=4;
function aiPlan(e){
  const tiles=[...reach(e)].map(k=>k.split(',').map(Number));let ps=state.units.filter(u=>u.hp>0&&(!u.wall||u.guard)&&hostile(u,e)),best=null;/* Keep Crystals are fair game */
  /* Challenged: only the challenger counts as a target, if it can be reached this turn */
  if(hasSt(e,'challenged')){const ch=byId(e.st.challenged.by);if(ch&&ch.hp>0&&tiles.some(([x,y])=>wpnsAt({...e,x,y},man({x,y,sz:e.sz},ch),ch).length))ps=[ch]}
  /* a siege map (BATTLE.siege): while the barricades still shut the keep, enemies ignore everyone and go for the barricades (below) */
  const siege=BATTLE.siege&&e.team==='e'&&!e.hold&&e.mov>0&&state.units.some(w=>w.cls==='Barricade'&&w.hp>0)&&field(ps,e,true)[key(e.x,e.y)]===undefined;
  if(!siege)for(const[x,y]of tiles)for(const p of ps){const d=man({x,y,sz:e.sz},p);
    for(const wi of wpnsAt({...e,x,y},d,p)){const f=forecast({...e,x,y},wi,p),A=f.A,D=f.D;
      const s=A.dmg*A.n*A.hit/100+(A.dmg*A.n>=p.hp?40:0)-(D?D.dmg*D.n*D.hit/200:0)+ter(x,y).av/10+(has(p,'taunt')?25:0)+(p.guard?15:0)/* Keep Crystals: what they came for */;
      if(!best||s>best.s)best={s,tile:{x,y},target:p,wi}}}
  const ab=!siege&&aiAbil(e,tiles,ps,!!best);if(ab&&(!best||ab.s>=best.s))return ab;
  if(best||e.hold||e.mov===0)return best||{};
  /* head for the foes the open way, unless breaking through a Cracked Wall is a shortcut (the way round is WALL_SHORTCUT+ moves longer)
     or the only way in: then it goes for the wall and batters it */
  const Fo=field(ps,e,true),Fw=field(ps,e),ko=Fo[key(e.x,e.y)],kw=Fw[key(e.x,e.y)],open=ko!==undefined&&!(kw!==undefined&&ko-kw>=WALL_SHORTCUT),F=open?Fo:Fw;
  /* walled off and nobody to hit: break the Cracked Wall in reach that's nearest the foes (it batters its way into the fort) */
  if(e.team==='e'&&!open){let wb=null;for(const w of state.units.filter(o=>o.wall&&o.hp>0&&(!siege||o.cls==='Barricade'))){const fw=F[key(w.x,w.y)]??999;if(wb&&fw>=wb.f)continue;
      for(const[x,y]of tiles){const wi=wpnsAt({...e,x,y},man({x,y,sz:e.sz},w),w)[0];if(wi!==undefined){wb={f:fw,tile:{x,y},target:w,wi};break}}}
    if(wb)return wb}let bt=null,bv=1e9;for(const[x,y]of tiles){const v=(F[key(x,y)]??999)-ter(x,y).av/100;if(v<bv){bv=v;bt={x,y}}}
  return{tile:bt};
}
async function enemyPhase(){
  clearSel();ui='idle';phase='enemy';lastActor=null;/* the last unit to act greys out with the rest */busy=true;tickSt('p','end');render();
  for(const u of state.units)if(u.team==='p')u.stone=0;
  banner('Enemy Phase','e');await sleep(950);
  for(const u of state.units)if(u.team==='e')for(const k in u.cd||{})if(u.cd[k]>0)u.cd[k]--;
  phaseHeal('e');shardTick('e');refreeze();tickSt('e','start');burnTick('e');fireTick();acidTick();render();await runAI('e');acidTick();/* and any that walked into it */tickSt('e','end');
  busy=false;if(over)return;
  spawnWaves(state.turn+1);
  state.turn++;state.units.forEach(u=>{u.acted=false;u.canto=0});phase='player';phaseHeal('p');shardTick('p');abPlayerStart();
  magmaTurn();avalancheTurn();checkEnd();if(over)return;
  for(const u of state.units)if(u.team==='p'&&u.stone)u.acted=true;
  render();banner('Player Phase','p');
  /* back to your squad: the camera centres on the middle of your units */
  {const ps=state.units.filter(u=>u.team==='p'&&u.hp>0);if(ps.length){const mx=ps.reduce((a,u)=>a+u.x,0)/ps.length,my=ps.reduce((a,u)=>a+u.y,0)/ps.length;centerOn(Math.round(mx),Math.round(my),true)}}
  saveGame();
  tip('enemy','Plan around the enemy','Press Danger to shade every tile an enemy can reach next turn.');
}
/* the Crystal Heart, on even turns: a 3×3 blast of crystal on your tankiest unit (highest max HP + Def) and whoever
   stands next to them. It can't miss; Res is taken off as usual. */
async function crystalStorm(e){
  const ps=state.units.filter(u=>u.hp>0&&hostile(u,e));if(!ps.length)return;
  const t=ps.reduce((a,b)=>b.maxhp+b.def>a.maxhp+a.def?b:a),w=IT.shatter,hit=ps.filter(u=>Math.abs(u.x-t.x)<=1&&Math.abs(u.y-t.y)<=1);
  if(ensureVisible(t.x,t.y))await sleep(300);toast('The Crystal Heart unleashes a Crystal Storm!');sfx('critcharge');await sleep(D(500));shake();
  for(const u of hit){const c=calc(e,w,u,null,{init:e,phase}),d=Math.min(u.hp,dmgMods(e,u,{init:e},Math.max(0,c.pow-c.df)));u.hp-=d;sfx('broke');shatterFx(u);pop(u,'-'+d,'crit');flash(u)}
  render();await sleep(D(700));
  for(const u of hit)haloSave(u);
  for(const u of hit)if(u.hp<=0&&R('phoenix')&&!run.phx){u.hp=Math.min(10,u.maxhp);run.phx=1;pop(u,'Phoenix!','heal');toast(`The Phoenix Feather saves ${u.name}`)}
  state.units=state.units.filter(u=>u.hp>0);render();checkEnd();
}
/* monster moves: the best-scoring ready move from any tile it can reach (Burrow and Flicker only from where it stands).
   Score = expected damage (+40 for a kill) + a value for each status it lands; buffs (Howl, Bark Skin) only when it can't attack or on 1 turn in 4, from the tile nearest the foes; Flicker
   only when hurt and next to a foe; Regenerate only below 60% HP. A move is used if it scores at least as well as a normal attack. */
const ST_VAL={stun:25,root:8,chill:8,blind:10,shell:30,weak:12,sunder:10,burn:10,guard:12,rally:8};
function aiAbil(e,tiles,ps,canAtk){
  if(e.team!=='e'||!MKITS[e.cls]||hasSt(e,'challenged'))return null;let best=null;
  const near=(x,y,r)=>ps.filter(p=>man({x,y,sz:e.sz},p)<=r).length;
  for(const id of MKITS[e.cls]){const a=ABIL[id];if((e.cd||{})[id]>0||a.when&&!a.when(e)||id==='regenerate'&&(e.noRegen||hasSt(e,'burn')))continue;
    /* pure buffs (Howl, Bark Skin): always considered when it can't attack, otherwise only 1 turn in 4; from the tile nearest the foes */
    const buff=a.side==='self'&&!a.dmg&&!a.st&&!a.healPct&&!a.healFlat&&!a.heal&&!a.when;/* a 'when' move (Hunker Down) is always taken once its condition is met */if(buff&&canAtk&&rand()>.25)continue;
    const from=a.side==='tile'?[[e.x,e.y]]:tiles;
    for(const[x,y]of from){const v={...e,x,y};
      for(const k of aimTiles(v,id)){const[tx,ty]=k.split(',').map(Number);let s=ter(x,y).av/10;
        if(a.bound){const nf=(px,py)=>Math.min(99,...state.units.filter(o=>o.hp>0&&hostile(o,e)&&!o.wall).map(o=>Math.abs(o.x-px)+Math.abs(o.y-py))),d0=nf(e.x,e.y),d1=nf(tx,ty);s=d1<d0?(d0-d1)*3:0}/* Bound: worth it for getting closer up or down a ledge */
        else if(a.side==='tile'&&!a.dmg){/* Flicker: escape to the tile furthest from the nearest foe */
          if(e.hp*2>=e.maxhp||!near(e.x,e.y,1))continue;s+=15+Math.min(...ps.map(p=>man({x:tx,y:ty},p)))}
        else{const lx=a.side==='tile'?tx:x,ly=a.side==='tile'?ty:y,w={...e,x:lx,y:ly},h=abHits(a.side==='tile'?w:v,id,tx,ty),s0=s;h.foes=h.foes.filter(t=>!t.wall);/* monster moves aren't wasted on walls */
          for(const t of h.foes){const V=a.dmg?abVs(w,id,t):abVs(w,id,t,0),hc=V.hit/100,dm=V.dmg*V.n;
            s+=a.dmg?dm*hc+(dm>=t.hp?40*hc:0):0;if(a.leech)s+=Math.min(dm*hc,e.maxhp-e.hp)*.6;/* Leech: worth more the more it would heal */if(a.st&&!stImmune(t,a.st[0])&&!hasSt(t,a.st[0]))s+=(ST_VAL[a.st[0]]||8)*hc;/* no value in a status they already have (a bat won't Screech the Deafened) */if(a.psn&&!t.psn)s+=8*hc;if(a.stone&&!stImmune(t,'stone'))s+=25*a.stone*hc}
          for(const t of h.allies){if(a.give&&near(t.x,t.y,4)&&!hasSt(t,a.give[0]))s+=ST_VAL[a.give[0]]||6;if(a.self&&near(lx,ly,3))s+=ST_VAL[a.self[0][0]]||6;
            if((a.healPct||a.healFlat||a.heal)&&t.hp<t.maxhp*.6)s+=Math.min(healAmt(e,id,t),t.maxhp-t.hp)*1.2}
          if(buff)s-=.5*Math.min(...ps.map(p=>man({x,y,sz:e.sz},p)))
          if(!h.foes.length&&!(a.give||a.self||a.healPct||a.healFlat||a.heal))continue;
          if(a.prio&&h.foes.length)s+=1000;/* a signature move (Death Roll) beats any other choice */
          if(!a.dmg&&!buff&&s<=s0)continue/* a move that would change nothing (everyone in reach already Deafened, nobody hurt to heal) */}
        if(s>0&&(!best||s>best.s))best={s,tile:{x:a.side==='tile'?e.x:x,y:a.side==='tile'?e.y:y},abil:id,aim:{x:tx,y:ty}}}}}
  return best;
}
let acting=null;/* the unit whose turn it is during the enemy phase, shown in the side panel */
async function runAI(team){if(team==='e')wakeCheck();
  for(const e of state.units.filter(u=>u.team===team)){
    await dlgIdle();/* a unit's last line plays out before the next enemy moves */
    if(e.hp<=0||over)continue;acting=e;render();if(e.stone){e.stone=0;render();continue}if(hasSt(e,'stun')){pop(e,'Stunned','miss');await sleep(300);continue}
    if(e.crystal||e.sleep)continue;/* Blight Crystals just float there; sleepers wait */
    if(e.boss&&e.cls==='CrystalHeart'&&state.turn%2===0){await crystalStorm(e);if(over)break;continue}const plan=aiPlan(e);
    /* fresh reinforcements can move, but hold off attacking until the next enemy phase */
    if(e.fresh){plan.target=null;plan.abil=null}
    if(plan.tile&&(plan.tile.x!==e.x||plan.tile.y!==e.y)){if(ensureVisible(plan.tile.x,plan.tile.y))await sleep(300);const crossed=fireCrossed(e,plan.tile.x,plan.tile.y);stepSfx(e,plan.tile.x,plan.tile.y);e.x=plan.tile.x;e.y=plan.tile.y;render();await sleep(330);if(crossed){fireHurt(e);if(e.hp<=0){await sleep(400);continue}}}
    /* Cover: the protector takes the hit instead, if the attacker can reach them from here */
    if(plan.target&&hasSt(plan.target,'cover')){const cv=byId(plan.target.st.cover.by);if(cv&&cv.hp>0&&cv!==plan.target){const wl=wpnsAt(e,man(e,cv),cv);if(wl.length){pop(cv,'Cover!','heal');plan.target=cv;plan.wi=wl[0];await sleep(250)}}}
    if(plan.abil){if(ensureVisible(plan.aim.x,plan.aim.y))await sleep(300);toast(`${e.name} uses ${ABIL[plan.abil].n}`);await useAbility(e,plan.abil,plan.aim.x,plan.aim.y);busy=true}
    if(plan.target&&plan.target.hp>0){await fight(e,plan.wi,plan.target);busy=true}
    if(over)break;
  }
  for(const u of state.units)if(u.team===team)delete u.fresh;
  acting=null
}

