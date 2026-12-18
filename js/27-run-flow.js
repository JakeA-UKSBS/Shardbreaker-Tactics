/* Run flow: new run, battles, title screen, win/lose, restore */
/* ---- flow ---- */
async function beginBattle(){
  run.fights=(run.fights||0)+1;const def=genBattle(run.fights,run.kind);BATTLE=def;
  setupBattle(run.roster);battleAllies();saveGame();regionSound(def.biome);await battleIntro();await preBattleChat();
}
async function newRun(){
  const seed=(Date.now()^Math.floor(Math.random()*1e9))>>>0;seedRng(seed);
  run={seed,n:0,uid:1,roster:[],pos:null,path:[],act:1,relics:[],rr:{},gold:30,meals:[],lost:0,ate:0};/* one region from each act's set (REGION_ACTS), then the Heart */run.biomes=REGION_ACTS.map(ids=>pick(ids.filter(b=>BIOMES[b])))
  /* the Crossroads: 5 random starting-roster characters (6 with the unlock); no guaranteed Mender */
  run.castUsed=[];const lv0=2,starters=shuffle(CAST.filter(c=>c.joins==='start'));
  const opts=starters.slice(0,unl('draft6')?6:5).map(c=>castUnit(c.id,lv0));
  run.map=genMap();titleEl.hidden=true;const asc=await sageScene();if(asc===null){titleEl.hidden=false;return false}run.asc=asc;if(A(3))run.gold=0;if(unl('funds'))run.gold+=20;
  {const k=await relicPick(3,['s'],'Ithren’s gift','');if(k==='purse')run.gold+=50}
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
/* the Injured penalty (for the rest of the run): −5 max HP, −1 Move, −1 Str or Mag (whichever it attacks with), −1 Spd */
const INJURY={hp:5,mov:1,pow:1,spd:1};
function injure(u){u.injured=1;u.maxhp=Math.max(1,u.maxhp-INJURY.hp);u.mov=Math.max(1,u.mov-INJURY.mov);const k=usesMag(u)?'mag':'str';u[k]=Math.max(0,u[k]-INJURY.pow);u.spd=Math.max(0,u.spd-INJURY.spd)}
async function winScreen(){
  await sleep(600);
  const survivors=state.units.filter(u=>u.team==='p'&&!u.summon),fallen=chStart.units.filter(s=>s.team==='p'&&!survivors.some(u=>u.id===s.id));
  run.roster=survivors.map(u=>{const r=clone(u);r.hp=Math.min(r.maxhp,r.hp+afterHeal());r.acted=false;r.stone=0;return r});
  /* injuries: below Ascension 5, a unit that falls for the first time gets back up at 1 HP after a win, but Injured for the rest of the run
     (INJURY: −5 max HP, −1 Move, −1 Str or Mag, −1 Spd). Fall again while Injured and it's gone for good. At Ascension 5 every fall is final. */
  const perma=A(5),dead=fallen.filter(s=>!s.summon&&(perma||s.injured)),hurt=fallen.filter(s=>!s.summon&&!perma&&!s.injured);
  run.roster.push(...hurt.map(s=>{const r=clone(s);injure(r);r.hp=1;r.acted=false;r.stone=0;r.psn=0;r.st={};return r}));
  const bossWin=run.kind==='boss',final=bossWin&&(run.act||1)>=ACTS,rw=battleRewards();
  if(dead.length){run.lost=(run.lost||0)+dead.length;(run.fallen=run.fallen||[]).push(...dead.map(u=>({n:u.name,c:CLS[u.cls].n,act:run.act||1,floor:run.n})))}if(bossWin&&!prof.bosses.includes(actBiome().id)){prof.bosses.push(actBiome().id);saveProf()}
  const gg=(GOLDWIN[run.kind]||GOLDWIN.battle)+(R('plenty')?15:0)+(rw.gold||0)+(state.bonus&&state.bonus.done?BONUS_GOLD:0);/* the bonus objective */run.gold=gold()+gg;afterFightMeals();
  /* beating the Crystal Heart ends the run: straight to Victory, no floor summary, loot or skills */
  /* beating the Crystal Heart ends the run: straight to Victory, no spoils */
  if(!final){const note={};for(const u of fallen)note[u.id]=dead.includes(u)?'Fallen for good':'Back up at 1 HP, Injured';
    await spoilsScreen({eyebrow:`Act ${run.act||1} · Floor ${run.n} of ${actLen()} won · Turn ${state.turn}${run.kind==='elite'?' · Elite':bossWin?' · Boss':''}`,title:BATTLE.title,
      text:bossWin?`${TheN(actBiome())} is cleared. The road leads on to ${theN(run.act>=2?BIOMES.heart:BIOMES[run.biomes[run.act]])}.`:'',gold:gg,items:rw,note,
      relics:run.kind==='elite'?{n:2,rs:['c','u'],title:'Relic'}:bossWin?{n:3,rs:['u','r'],title:'The boss’s hoard'}:null,forge:run.kind==='elite',skill:!!run.pendSkill,btn:'Press on'});
  }
  run.pendSkill=null;
  if(final){const news=endRun(true);sfx('fanfare');await modal(`<div class="endban win">Victory</div><div class="eyebrow">${seedTag(run.seed)}${run.asc?` · Ascension ${run.asc}`:''} · ${fmtTime(run.time)}</div><h2>The blight is broken</h2>${newsHTML(news)}<div class="roster">${run.roster.map(u=>`<div><img src="${portrait(u)}" alt="">${u.name}<span class="hint">${CLS[u.cls].n}</span></div>`).join('')}</div><div class="mbtns"><button class="go" type="button" data-m="ok">Back to title</button></div>`);
    try{localStorage.removeItem(SAVE)}catch(_){}run=null;titleScreen();return}
  if(bossWin){run.act=(run.act||1)+1;run.map=genMap();run.pos=null;run.path=[];/* straight on to the next act: no region intro box */
    if(run.act===2||run.act===3)await actCrossroads()}
  await mapStep();
}
async function loseScreen(){
  await sleep(500);sfx('defeat');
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
