/* Spoils: the screen after every won fight (found items, relic, weapon +1, skill) */
/* ---- Spoils: one screen after every win with everything it gave: gold, found items (tap one on the unit who takes it),
   then (elites) a relic and a weapon +1, (bosses) a relic, and sometimes a skill to learn. Continue applies the picks. ---- */
async function spoilsScreen(o){
  const U=run.roster,S={give:{},relic:null,forge:null,learner:null,skill:null};
  const items=o.items||[],rel=o.relics?shuffle(relicPool(o.relics.rs)).slice(0,o.relics.n):[];
  const skO={};if(o.skill)U.forEach((u,i)=>{const l=shuffle(roleSkills(u).slice()).slice(0,3);if(l.length)skO[i]=l});
  const learners=Object.keys(skO).map(Number);S.learner=learners.length?learners[0]:null;
  const takes=(u,k)=>!((isWpn(k)||IT[k].t==='spirit')&&!canUse(u,k));
  const forgeOk=u=>{const w=weaponOf(u);return!!w&&forgeLv(w)<FORGE_MAX},forgers=o.forge?U.map((u,i)=>i).filter(i=>forgeOk(U[i])):[];
  const sub=t=>t?` <small>· ${t}</small>`:'';
  const draw=()=>{
    const nIt=items.filter((k,j)=>S.give[j]==null&&U.some(u=>takes(u,k))).length;
    const left=[nIt&&`Item ×${nIt}`,rel.length&&S.relic==null&&'Relic ×1',forgers.length&&S.forge==null&&'Weapon upgrade ×1',learners.length&&S.skill==null&&'Skill ×1'].filter(Boolean);
    const needRel=rel.length&&S.relic==null;
    const squad=`<section class="sp-sec sp-squad"><h3>Squad${items.length?' · Items':''}</h3>${items.length?`<p>Found ${items.map(k=>`<b>${IT[k].n}</b>`).join(', ')}. Tap an item on the unit who takes it.</p>`:''}
      ${U.map((u,i)=>`<div class="sp-u"><img src="${uSpr(u)}" alt=""><div class="sp-ui"><b>${u.name}</b><span>${(o.note&&o.note[u.id])||`${CLS[u.cls].n} · Lv ${u.lv}`}</span>${squadHp(u)}</div>
        <div class="sp-its">${items.map((k,j)=>`<button type="button" class="sp-it${S.give[j]===i?' on':''}" data-sp="g${j}:${i}" aria-label="Give ${IT[k].n} to ${u.name}"${takes(u,k)?'':' disabled title="Can’t use it"'}><img src="${icon(k)}" alt=""></button>`).join('')}</div></div>`).join('')}</section>`;
    const relic=rel.length?`<section class="sp-sec sp-wide"><h3>${o.relics.title||'Relic'}${sub('Take one')}</h3><div class="sp-rels">${rel.map((k,x)=>`<button type="button" class="sp-rel${S.relic===x?' on':''}" data-sp="r${x}"><span><img src="${relicArt(k)}" alt=""><b>${RELICS[k].n}</b></span><em>${RELICS[k].d}</em></button>`).join('')}</div></section>`:'';
    const forge=forgers.length?`<section class="sp-sec"><h3>${rwTag('weapon','Weapon')} upgrade +1</h3>${forgers.map(i=>{const w=weaponOf(U[i]);return`<button type="button" class="sp-row${S.forge===i?' on':''}" data-sp="f${i}"><img src="${icon(w.k)}" alt=""><b>${U[i].name}</b><span>${IT[w.k].n}</span><i>+1</i></button>`}).join('')}<button type="button" class="sp-skip" data-sp="fx">${S.forge===-1?'Upgrade skipped':'Leave it'}</button></section>`:'';
    const skill=learners.length?`<section class="sp-sec"><h3>New ${rwTag('skill','skill')}${sub('A lucky find')}</h3><div class="sp-who">${learners.map(i=>`<button type="button" class="sp-chip${S.learner===i?' on':''}" data-sp="l${i}">${U[i].name}</button>`).join('')}</div>${(skO[S.learner]||[]).map(k=>`<button type="button" class="sp-row sp-sk${S.skill===k?' on':''}" data-sp="s${k}"><b>${SKILLS[k].n}</b><span>${SKILLS[k].d}</span></button>`).join('')}<button type="button" class="sp-skip" data-sp="sx">${S.skill===''?'Skill skipped':'Leave it'}</button></section>`:'';
    const right=relic+forge+skill;
    modalEl.innerHTML=`<div class="mbox spoils"><div class="sp-head"><div><div class="eyebrow">${o.eyebrow}</div><h2>${o.title}</h2>${o.text?`<p>${o.text}</p>`:''}</div><div class="sp-gold"><img src="${coinArt()}" alt="">+${o.gold} gold<span>· ${gold()} total</span></div></div>
      <div class="sp-body">${squad}${right?`<div class="sp-right">${right}</div>`:''}</div>
      <div class="sp-foot"><span>${left.length?`Still to choose: ${left.join(', ')}`:'All set.'}</span><button class="go" type="button" data-sp="ok"${needRel?' disabled':''}>${o.btn||'Continue'}</button></div></div>`;
    modalEl.hidden=false;
  };
  draw();
  await new Promise(res=>{modalEl.onclick=e=>{const b=e.target.closest('[data-sp]');if(!b||b.disabled)return;const v=b.dataset.sp;uiSfx(v,b.textContent.trim());
    if(v==='ok'){sfx('select');/* a confirm noise moving on */modalEl.hidden=true;modalEl.onclick=null;return res()}
    const c=v[0],r=v.slice(1);
    if(c==='g'){const[j,i]=r.split(':').map(Number);S.give[j]=S.give[j]===i?null:i}
    else if(c==='r')S.relic=+r;else if(c==='f')S.forge=r==='x'?-1:+r;else if(c==='l'){S.learner=+r;S.skill=null}else if(c==='s')S.skill=r==='x'?'':r;
    draw()}});
  /* apply: items (a full bag asks what to swap out), relic, weapon +1, skill */
  for(const[j,i]of Object.entries(S.give))if(i!=null&&await stow(U[i],items[j]))sfx('item');
  if(S.relic!=null){const k=rel[S.relic];(run.relics=run.relics||[]).push(k);sfx('fanfare');toast(`${RELICS[k].n} obtained`);await onRelic(k)}
  if(S.forge!=null&&S.forge>=0){const w=weaponOf(U[S.forge]);forge(w);sfx('anvil');toast(`${U[S.forge].name}’s weapon is now the ${IT[w.k].n}`)}
  if(S.skill){const u=U[S.learner];(u.skills=u.skills||[]).push({id:S.skill,src:'learned'});sfx('fanfare');toast(`${u.name} learns ${SKILLS[S.skill].n}`)}
}
