/* Run flow: new run, battles, title screen, win/lose, restore */
/* ---- flow ---- */
async function beginBattle(){
  run.fights=(run.fights||0)+1;const def=genBattle(run.fights,run.kind);BATTLE=def;
  setupBattle(run.roster);battleAllies();saveGame();regionSound(def.biome);await battleIntro();
}
async function newRun(){
  const seed=(Date.now()^Math.floor(Math.random()*1e9))>>>0;seedRng(seed);
  run={seed,n:0,uid:1,roster:[],pos:null,path:[],act:1,relics:[],rr:{},gold:30,meals:[],lost:0,ate:0};/* one region from each act's set (REGION_ACTS), then the Heart */run.biomes=REGION_ACTS.map(ids=>pick(ids.filter(b=>BIOMES[b])))
  /* the Crossroads: 5 random starting-roster characters (6 with the unlock); no guaranteed Mender */
  /* TEST_START (temporary, for testing): always offered at the Crossroads, on top of the usual random starters */
  const TEST_START=['yvaine','raptor'];
  run.castUsed=[];const lv0=2,starters=shuffle(CAST.filter(c=>c.joins==='start'&&!TEST_START.includes(c.id)));
  const opts=[...TEST_START.map(id=>castUnit(id,lv0)),...starters.slice(0,unl('draft6')?6:5).map(c=>castUnit(c.id,lv0))];
  run.map=genMap();titleEl.hidden=true;const asc=await sageScene();if(asc===null){titleEl.hidden=false;return false}run.asc=asc;if(A(3))run.gold=0;if(unl('funds'))run.gold+=20;
  {const k=await relicPick(3,['s'],'Ithren’s gift','');if(k==='purse')run.gold+=30}
const squad=await musterScene(opts,3);if(!squad)return false;
  run.roster=squad;squad.forEach(castJoined);
  if(unl('startRelic'))await relicPick(2,['c','u'],'An heirloom','Choose a relic to carry from the start.',[pick(relicPool(['h']))]);
  if(R('satchel'))squad.forEach(u=>{if(u.items.length<5)u.items.push({k:'salve',u:IT.salve.uses})});
  await mapStep();return true;
}
async function titleScreen(){
  music('title');ambience(null);
  for(;;){
    const sv=loadGame(),items=[];
    if(sv&&sv.run)items.push(['cont','Continue']);
    items.push(['new','New Run'],...(ACH_ON?[['records',`Unlocks · ${prof.ach.length}/${ACH.length}`]]:[]),['hist','Run History'],['opts','Options']);
    const m=await titleMenu(items);
    if(m==='opts'){await optionsMenu(true);continue}
    if(m==='records'){await recordsScreen();continue}
    if(m==='hist'){await historyScreen();continue}
    if(m==='cont'){titleEl.hidden=true;try{restore(sv)}catch(e){console.error(e);try{localStorage.removeItem(SAVE)}catch(_){}run=null;titleEl.hidden=false;toast('That save couldn’t be loaded');continue}
      if(run.phase==='map')mapStep();else{regionSound(BATTLE.biome);banner('Player Phase','p')}return}
    if(sv&&sv.run&&await modal(`<h2>Start a new run?</h2><p>Your run in progress will be lost.</p><div class="mbtns"><button type="button" data-m="no">Back</button><button type="button" class="go" data-m="yes">New Run</button></div>`)!=='yes')continue;
    if(await newRun())return;
  }
}
/* run timer: run.time counts seconds of play (from the sage on), paused while the tab is hidden or on the title screen. Kept in the save and in Run History */
const fmtTime=t=>{t=Math.max(0,Math.floor(t||0));const h=Math.floor(t/3600),m=Math.floor(t/60)%60,s=t%60,p=n=>String(n).padStart(2,'0');return h?`${h}:${p(m)}:${p(s)}`:`${m}:${p(s)}`};
setInterval(()=>{const el=$('#runTime');if(!run||!titleEl.hidden){if(el)el.textContent='';return}if(!document.hidden)run.time=(run.time||0)+1;if(el)el.textContent=fmtTime(run.time)},1000);
/* HP carries between fights: no healing after a win (only the Waybread relic's 3 HP); camps heal fully, taverns do not */
const afterHeal=()=>R('waybread')?3:0;
async function winScreen(){
  await sleep(600);
  const survivors=state.units.filter(u=>u.team==='p'&&!u.summon),fallen=chStart.units.filter(s=>s.team==='p'&&!survivors.some(u=>u.id===s.id));
  run.roster=survivors.map(u=>{const r=clone(u);r.hp=Math.min(r.maxhp,r.hp+afterHeal());r.acted=false;r.stone=0;return r});
  /* permadeath is Ascension 5 only: below that, fallen units get back up at 1 HP after a win (as they were when the fight started) */
  const perma=A(5);if(!perma)run.roster.push(...fallen.filter(s=>!s.summon).map(s=>{const r=clone(s);r.hp=1;r.acted=false;r.stone=0;r.psn=0;r.st={};return r}));
  const bossWin=run.kind==='boss',final=bossWin&&(run.act||1)>=ACTS,rw=battleRewards();
  if(perma){run.lost=(run.lost||0)+fallen.length;(run.fallen=run.fallen||[]).push(...fallen.map(u=>({n:u.name,c:CLS[u.cls].n,act:run.act||1,floor:run.n})))}if(bossWin&&!prof.bosses.includes(actBiome().id)){prof.bosses.push(actBiome().id);saveProf()}
  const gg=(GOLDWIN[run.kind]||GOLDWIN.battle)+(R('plenty')?15:0)+(rw.gold||0);run.gold=gold()+gg;afterFightMeals();
  const ro=survivors.map(u=>`<div><img src="${portrait(u)}" alt="">${u.name}<span class="hint">Lv ${u.lv} · ${Math.min(u.maxhp,u.hp+afterHeal())}/${u.maxhp} HP</span></div>`).join('')+fallen.map(u=>`<div class="dead"><img src="${portrait(u)}" alt="">${u.name}<span class="hint">${perma?'Fallen':'Back up at 1 HP'}</span></div>`).join('');
  /* beating the Crystal Heart ends the run: straight to Victory, no floor summary, loot or skills */
  if(!final){await modal(`<div class="eyebrow">Act ${run.act||1} · Floor ${run.n} of ${actLen()} won · Turn ${state.turn}</div><h2>${BATTLE.title}</h2><p>${final?'The run is complete.':bossWin?`${TheN(actBiome())} is cleared. The road leads on to ${theN(run.act>=2?BIOMES.heart:BIOMES[run.biomes[run.act]])}.`:''}</p><div class="roster">${ro}</div><p>${rw.length?`Found: ${rw.map(k=>`<b>${IT[k].n}</b>`).join(', ')}. `:''}<span class="gold">+${gg} gold</span></p><div class="mbtns"><button class="go" type="button" data-m="next">${final?'Finish':'Press on'}</button></div>`);
  for(const k of rw)await giveTo(k,'From the battlefield.',true);
  if(run.pendSkill){run.pendSkill=null;await learnSkill()}}
  else run.pendSkill=null;
  if(run.kind==='elite'){await relicPick(2,['c','u'],'The elite’s spoils','');
    const u=await pickUnit(`Choose a unit for a ${rwTag('weapon')} upgrade +1`,'',u=>{const w=weaponOf(u);return!w?'No weapon':forgeLv(w)>=FORGE_MAX?'Already +3':null},'Leave it',undefined,'weapon');
    if(u){const w=weaponOf(u);forge(w);sfx('item');toast(`${u.name}’s weapon is now the ${IT[w.k].n}`)}}
  if(bossWin&&!final)await relicPick(3,['u','r'],'The boss’s hoard','');
  if(final){const news=endRun(true);sfx('fanfare');await modal(`<div class="endban win">Victory</div><div class="eyebrow">${seedTag(run.seed)}${run.asc?` · Ascension ${run.asc}`:''} · ${fmtTime(run.time)}</div><h2>The blight is broken</h2>${newsHTML(news)}<div class="roster">${run.roster.map(u=>`<div><img src="${portrait(u)}" alt="">${u.name}<span class="hint">${CLS[u.cls].n}</span></div>`).join('')}</div><div class="mbtns"><button class="go" type="button" data-m="ok">Back to title</button></div>`);
    try{localStorage.removeItem(SAVE)}catch(_){}run=null;titleScreen();return}
  if(bossWin){run.act=(run.act||1)+1;run.map=genMap();run.pos=null;run.path=[];const B=actBiome();
    await modal(`<div class="eyebrow">Act ${run.act}</div><h2>${B.n}</h2><p>${B.d}</p><div class="mbtns"><button class="go" type="button" data-m="ok">Press on</button></div>`)
    if(run.act===2||run.act===3)await actCrossroads()}
  await mapStep();
}
async function loseScreen(){
  await sleep(500);
  const sq=chStart.units.filter(u=>u.team==='p'&&!u.summon);
  const m=await modal(`<div class="endban lose">Defeat</div><div class="eyebrow">${seedTag(run.seed)}${run.asc?` · Ascension ${run.asc}`:''} · ${fmtTime(run.time)}</div><p>Your squad fell in Act ${run.act||1}, floor ${run.n} of ${RUN_LEN}, in ${TheN(actBiome()).replace(/^The /,'the ')}.</p><div class="roster">${sq.map(u=>`<div class="dead"><img src="${portrait(u)}" alt="">${u.name}<span class="hint">${CLS[u.cls].n} · Lv ${u.lv}</span></div>`).join('')}</div><div class="mbtns"><button class="go" type="button" data-m="title">Back to title</button></div>`);
  const news=endRun(false);if(news.length)await modal(`<h2>Progress</h2>${newsHTML(news)}<div class="mbtns"><button class="go" type="button" data-m="ok">Back to title</button></div>`);
  try{localStorage.removeItem(SAVE)}catch(_){}run=null;titleScreen();
}
function restore(d){
  run=d.run;seedRng(d.rng);
  const fix=us=>us.forEach(u=>{ensureCls(u.cls);u.items.forEach(it=>ensureIt(it.k))});
  fix(run.roster);if(run.phase==='map')return;
  BATTLE=d.def;
  fix([...d.state.units,...(d.chStart?d.chStart.units:[])]);
  state=d.state;chStart=d.chStart||clone(state);enterMap();
}
