/* Gold, meals and the tavern */
/* ---- gold and meals ---- */
/* GOLDWIN: gold earned for winning each kind of fight */
const GOLDWIN={battle:25,elite:45,boss:80};
const gold=()=>run&&run.gold||0;
/* food: temporary buffs that last n fights (counted down after each won fight) */
/* p = price in gold, f = how many fights it lasts, d = effect shown in game */
const MEALS={
  boar:{n:'Roast Boar',p:35,f:3,d:'+2 damage'},
  bread:{n:'Honey Bread',p:25,f:3,d:'+15 Hit'},
  pie:{n:'Fish Pie',p:30,f:3,d:'+2 Def and Res'},
  stew:{n:'Pepper Stew',p:40,f:2,d:'+1 Move'},
  soup:{n:'Mushroom Soup',p:20,f:3,d:'Immune to poison'},
  /* orchard fruit (free, from the Orchard event): temporary like food, with their own effects */
  vigourApple:{n:'Vigour Apple',f:2,d:'+1 Str and Mag for every unit',fruit:1},
  quickberry:{n:'Quickberries',f:2,d:'Ability cooldowns are 1 turn shorter',fruit:1}
};
const M=id=>!!(run&&run.meals&&run.meals.some(m=>m.id===id&&m.n>0));
function afterFightMeals(){if(!run)return;if(run.meals){run.meals.forEach(m=>m.n--);run.meals=run.meals.filter(m=>m.n>0)}}

/* ---- the tavern ---- */
/* KEEPER: the innkeeper's name (she's drawn into Rhi's tavern scene) */
const KEEPER={name:'Marla'};
/* p = price in gold, d = effect, all = affects the whole squad, st = which stat(s) the chosen unit gains */
const DRINKS={
  ale:{n:'A round of ale',p:25,d:'Every unit gains 15 EXP.',all:true},
  whiskey:{n:'Dragonfire Whiskey',p:45,d:'One unit gains +1 Str or Mag (whichever is higher).',st:u=>u.mag>u.str?'mag':'str'},
  cordial:{n:'Moonberry Cordial',p:45,d:'One unit gains +1 Spd.',st:()=>'spd'},
  stout:{n:'Ironbark Stout',p:45,d:'One unit gains +1 Def.',st:()=>'def'},
  tea:{n:'Sage Tea',p:35,d:'One unit gains +1 Res and +1 Luck.',st:()=>['res','lck']}
};
const GREET=['“What’ll it be?”'];
const tavEl=document.createElement('div');tavEl.className='tav';tavEl.hidden=true;document.body.appendChild(tavEl);
function tavShow(text,opts){
  /* opts: [key,label,sub?,disabled?] -> resolves with the chosen key */
  tavEl.querySelector('.tv-text').innerHTML=text;
  tavEl.querySelector('.tv-gold').textContent=gold()+' gold';
  tavEl.querySelector('.tv-opts').innerHTML=opts.map(([k,l,sub,dis])=>`<button type="button" class="tv-o" data-t="${k}"${dis?' disabled':''}>${l}${sub?`<span>${sub}</span>`:''}</button>`).join('');
  return new Promise(res=>{tavEl.onclick=e=>{const b=e.target.closest('[data-t]');if(!b||b.disabled)return;uiSfx(b.dataset.t,b.textContent.trim())||sfx('tick');res(b.dataset.t)}});
}
/* Innkeeper's Token: tavern prices 10g less */
const tp=n=>Math.max(0,n-(R('token')?10:0));
function spend(n){run.gold=gold()-n;sfx('buy')}
async function tavernNode(){
  const bought=new Set(),done={},B=actBiome();
  const hires=castOffer(3,Math.max(1,Math.round(run.roster.reduce((a,u)=>a+u.lv,0)/run.roster.length))+(R('lantern')?1:0),'tavern');
  /* hires who join already advanced (Lv 1 but strong: and the after-Act-1 cast) cost 45 more */
  /* stronger hires cost more: 3g for each BST point above the average of tonight's hires (3g less for each below) */
  const avgBst=hires.length?hires.reduce((a,u)=>a+bst(u),0)/hires.length:0,price=u=>tp(Math.max(20,Math.round(40+15*u.lv+(CLS[u.cls].tier===2?45:0)+3*(bst(u)-avgBst))));
  tavEl.innerHTML=`<div class="tv-scene"><img class="tv-bg" src="${tavernArt()}" alt="${KEEPER.name} behind the bar"><span class="tv-gold"></span></div>
    <div class="tv-box"><div class="tv-name">${KEEPER.name}, the innkeeper</div><p class="tv-text"></p><div class="tv-opts"></div></div>`;
  tavEl.hidden=false;ambience(null);music('tavern');sfx('marla');
  /* the dialogue box starts at the size of its biggest menu (drinks, food or hires), so it doesn't jump about as you open them */
  {const bx=tavEl.querySelector('.tv-box'),o=bx.querySelector('.tv-opts'),t=bx.querySelector('.tv-text');let mx=0;
    const fit=(txt,l)=>{t.innerHTML=txt;o.innerHTML=l.map(([a,b])=>`<button type="button" class="tv-o">${a}${b?`<span>${b}</span>`:''}</button>`).join('');mx=Math.max(mx,bx.offsetHeight)};
    fit('“Here’s what I’m pouring tonight.”',[...Object.values(DRINKS).map(x=>[`<img class="tv-ic" src="${mugArt()}" alt="">${x.n} · 00g`,x.d+' (sold out)']),['Back','']]);
    fit('“Kitchen’s open. It all lasts a few fights, for the whole table.”',[...Object.entries(MEALS).filter(([,x])=>!x.fruit).map(([k,x])=>[`<img class="tv-ic" src="${mealArt(k)}" alt="">${x.n} · 00g`,`${x.d} for ${x.f} fights (already eaten)`]),['Back','']]);
    fit('“They’ll follow you for the right price.” Your squad is full, so someone would have to stay behind.',[...hires.map(u=>[`<img class="tv-spr" src="${uSpr(u)}" alt="">${u.name} · 000g`,`${CLS[u.cls].n} · Lv ${u.lv} · HP ${u.maxhp} ${usesMag(u)?'Mag '+u.mag:'Str '+u.str} Spd ${u.spd} Def ${u.def} Res ${u.res}`]),['Back','']]);
    bx.style.minHeight=mx+'px'}
  tip('tavern','The tavern','Spend the gold you earn from fights: one drink, one meal and one hire per visit. Food lasts a few fights; drink boosts are permanent.');
  let text=pick(GREET);
  for(;;){
    const m=await tavShow(text,[['drink','Drinks at the bar',done.drink?'You’ve had your drink':'Ale, spirits and tea',done.drink],['food','Something to eat',done.food?'You’ve eaten':`Buffs for a few fights${(run.meals||[]).length?` · ${run.meals.length} active`:''}`,done.food],['hire','Anyone looking for work?',done.hire?'You’ve hired someone':`${hires.length} sellsword${hires.length===1?'':'s'} at the tables`,done.hire],/*['rumour','Heard any rumours?',''],*/['leave','Head back out','']]);
    if(m==='leave'){tavEl.hidden=true;tavEl.onclick=null;regionSound(B.id);return}
    if(m==='rumour'){text=pick([`“They say ${B.boss.name||'a minotaur lord'} is waiting at the end of ${theN(B)}. ${B.tip[2]}”`,`“A traveller came through last week, white as milk. Said ${theN(B)} is no place for the unprepared. ${B.tip[2]}”`]);continue}
    if(m==='drink'){
      for(;;){const d=await tavShow('“Here’s what I’m pouring tonight.”',[...Object.entries(DRINKS).map(([k,x])=>[k,`<img class="tv-ic" src="${mugArt()}" alt="">${x.n} · ${tp(x.p)}g`,x.d+(bought.has(k)?' (sold out)':''),bought.has(k)||gold()<tp(x.p)]),['back','Back','']]);
        if(d==='back')break;const x=DRINKS[d];if(x.all)sfx('pour');
        if(x.all){spend(tp(x.p));bought.add(d);done.drink=1;tavEl.hidden=true;for(const u of run.roster){const g=gainExp(u,30);if(g&&g.gains)await levelUp(u,g)}tavEl.hidden=false;text='“To the road!” The whole squad drinks, and tells each other stories that get bigger with every round.';break}
        tavEl.hidden=true;const u=await pickUnit(`Who drinks the ${x.n}?`,x.d);tavEl.hidden=false;if(!u)continue;
        spend(tp(x.p));sfx('pour');bought.add(d);done.drink=1;const ss=[].concat(x.st(u));ss.forEach(s=>{if(s==='hp'){u.maxhp++;u.hp++}else u[s]++});
        text=`${u.name} downs the ${x.n}. ${ss.map(s=>SL[s]+' +1').join(', ')}. “Steady now.”`;break}
      continue}
    if(m==='food'){sfx('marlaFood');
      const act=(run.meals||[]).map(x=>`${MEALS[x.id].n} (${x.n} fight${x.n>1?'s':''} left)`).join(', ');
      const f=await tavShow(`“Kitchen’s open. It all lasts a few fights, for the whole table.”${act?` Still in your bellies: ${act}.`:''}`,[...Object.entries(MEALS).filter(([,x])=>!x.fruit).map(([k,x])=>[k,`<img class="tv-ic" src="${mealArt(k)}" alt="">${x.n} · ${tp(x.p)}g`,`${x.d} for ${x.f} fights${M(k)?' (already eaten)':''}`,M(k)||gold()<tp(x.p)]),['back','Back','']]);
      if(f!=='back'){spend(tp(MEALS[f].p));done.food=1;run.ate=(run.ate||0)+1;const n=MEALS[f].f+(R('plenty')?1:0)+(R('Cook_book')?1:0)+(unl('gourmet')?1:0);(run.meals=run.meals||[]).push({id:f,n});sfx('eat');text=`The ${MEALS[f].n} arrives steaming. ${MEALS[f].d} for the next ${n} fights.`}
      continue}
    if(m==='hire'){
      if(!hires.length){text='“That’s everyone who wanted work tonight.”';continue}
      const full=run.roster.length>=TEAM_CAP;sfx('marlaHire');
      const h=await tavShow(`“They’ll follow you for the right price.”${full?` Your squad is full (${TEAM_CAP}), so someone would have to stay behind.`:''}`,[...hires.map((u,i)=>['h'+i,`<img class="tv-spr" src="${uSpr(u)}" alt="">${u.name} · ${price(u)}g`,`${CLS[u.cls].n} · Lv ${u.lv} · HP ${u.maxhp} ${usesMag(u)?'Mag '+u.mag:'Str '+u.str} Spd ${u.spd} Def ${u.def} Res ${u.res}`,gold()<price(u)]),['back','Back','']]);
      if(h==='back')continue;const nu=hires[+h.slice(1)];
      if(full){tavEl.hidden=true;const d=await modal(`<h2>Who stays behind?</h2><p>${nu.name} takes their place.</p><div class="draft">${run.roster.map((u,i)=>`<button type="button" class="dcard" data-m="d${i}">${unitCard(u)}</button>`).join('')}</div><div class="mbtns"><button type="button" data-m="skip">Keep my squad</button></div>`);tavEl.hidden=false;
        if(d==='skip')continue;run.roster.splice(+d.slice(1),1)}
      spend(price(nu));done.hire=1;run.roster.push(nu);castJoined(nu);hires.splice(hires.indexOf(nu),1);text=`${nu.name} finishes their drink and picks up their gear. “When do we leave?”`;continue}
  }
}

/* PNG art (art/<key>.png, see art() in 03-art.js) */
function mealArt(id){return art('meals/'+id)}
function mugArt(){return art('ui/mug')}
function tavernArt(){return art('scenes/tavern')}
