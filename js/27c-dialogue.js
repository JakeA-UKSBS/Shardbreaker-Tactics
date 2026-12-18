/* ---- dialogue: a box over the bottom of the battlefield with the speaker's portrait, a name plate and text that types out ----
   say([[who,text],...]) shows the lines one after another and resolves when they're done (at once if Dialogue is off in Options).
   who: a cast id ('jun'), a unit, or any name (no portrait). Click, Space or Enter: finish the line / next line. Esc: skip the rest.
   Portraits: art/portraits/<cast id>.png, shown zoomed up. */

/* portraits: art/portraits/<cast id>.png, a 26x26 crop of the head and shoulders from each character's idle battle sprite
   (redraw or replace any of them freely; a character with no file just talks without one) */
function dlgPortrait(id, px) {
  if (!ART_PNG.has('portraits/' + id)) return '';
  return `<div class="dlg-pic" style="width:${px}px;height:${px}px"><img src="art/portraits/${id}.png" alt="" width="${px}" height="${px}"></div>`;
}

/* who -> {name, cast id}: a cast id, a unit, or a plain name */
function dlgWho(who) {
  if (who && typeof who === 'object') return { n: who.name, id: who.cast };
  const c = castDef(who);
  return c ? { n: c.name, id: c.id } : { n: String(who || ''), id: null };
}

let dlgQ = Promise.resolve();
const dlgOn = () => settings.dialogue !== false;

/* lines play in order, and a second say() waits for the first */
function say(lines) {
  if (!dlgOn() || !lines || !lines.length) return Promise.resolve();
  const run = dlgQ.then(() => dlgShow(lines));
  dlgQ = run.catch(() => {});
  return run;
}
/* the enemy phase waits here while a line is on screen */
const dlgIdle = () => dlgQ;

function dlgShow(lines) {
  return new Promise(done => {
    /* a veil over the battlefield holds the clicks while a line is up, so the fight waits too */
    const vp = $('#vp'), veil = document.createElement('div'), box = document.createElement('div');
    veil.className = 'dlg-veil';
    box.className = 'dlg';
    veil.appendChild(box);
    vp.appendChild(veil);
    let i = 0, typing = null, full = '';
    const show = () => {
      const [who, text] = lines[i], w = dlgWho(who);
      full = text;
      const pic = w.id ? dlgPortrait(w.id, 104) : '';
      box.innerHTML = `${pic}<div class="dlg-body${pic ? '' : ' nopic'}"><div class="dlg-name">${w.n}</div><p class="dlg-text"></p><span class="dlg-more">▼</span></div>`;
      const p = box.querySelector('.dlg-text');
      let n = 0;
      clearInterval(typing);
      typing = setInterval(() => {
        n += 2;
        p.textContent = full.slice(0, n);
        if (n >= full.length) { clearInterval(typing); typing = null; box.classList.add('ready'); }
      }, 22);
      box.classList.remove('ready');
    };
    const end = () => { clearInterval(typing); document.removeEventListener('keydown', key, true); veil.remove(); done(); };
    const next = () => {
      if (typing) { clearInterval(typing); typing = null; box.querySelector('.dlg-text').textContent = full; box.classList.add('ready'); return; }
      if (++i >= lines.length) return end();
      sfx('tick');
      show();
    };
    const key = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); next(); }
    };
    /* the board pans and picks on pointer events at the viewport, so keep every one of them inside the veil */
    for (const t of ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'contextmenu', 'wheel']) veil.addEventListener(t, e => e.stopPropagation());
    veil.addEventListener('click', e => { e.stopPropagation(); next(); });
    document.addEventListener('keydown', key, true);
    show();
  });
}

/* ---- falling in battle: the unit says a last line. Below Ascension 5 a first fall means an injury (back after the fight);
   a second fall, or any fall from Ascension 5 up, means they're gone for the rest of the run */
const FALL_LINES = { hurt: "I'll have to rest...", lost: "You'll have to continue without me..." };
let dlgSeen = null;/* the squad's ids last time we looked, so a fall is noticed once */
function fallCheck() {
  if (!state || !state.units) return;
  const now = state.units.filter(u => u.team === 'p' && !u.summon && u.hp > 0);
  if (!dlgSeen || dlgSeen.battle !== BATTLE) { dlgSeen = { battle: BATTLE, units: now.slice() }; return; }
  const gone = dlgSeen.units.filter(u => !now.includes(u) && u.cast);
  dlgSeen.units = now.slice();
  for (const u of gone) say([[u, u.injured || A(5) ? FALL_LINES.lost : FALL_LINES.hurt]]);
}

/* ---- before a fight: a short exchange on maps that have one (map id -> lines). Shown after the battle's intro card. */
const PRE_CHAT = {
  /* example:
  town_forest: [['jun', "There's a door in the east wall..."], ['kili', 'Then we hold the gate first.']], */
};
async function preBattleChat() {
  const lines = BATTLE && PRE_CHAT[BATTLE.mapId];
  if (lines) await say(lines.filter(([who]) => typeof who !== 'string' || !CAST.some(c => c.id === who) || state.units.some(u => u.cast === who)));
}
