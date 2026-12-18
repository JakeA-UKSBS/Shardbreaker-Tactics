/* The named cast: each character's class and weapon. Their art is hand-drawn PNGs in art/cast/<id>/ (see castPng). */

/* ---- the cast's classes ----
   Each class is drawn from a rig body: role.move.weapon.tier (the same parts as the generated classes).
   Its key is G.<rig>.<Name>, e.g. G.skirm.foot.bow.1.Archer, and CLS[key].n is the class name. */
const CAST_CLASSES = {
  /* base classes */
  Archer: "skirm.foot.bow.1",
  Brawler: "bruiser.foot.heavy.1",
  Cultist: "caster.foot.art.1",
  "Ice Mage": "caster.foot.art.1",
  "Elemental Mage": "caster.foot.art.1",
  Knight: "knight.armour.pole.1",
  Mender: "support.foot.spirit.1",
  Rogue: "rogue.foot.blade.1",
  Shieldmaiden: "shield.foot.blade.1",
  Fighter: "sword.foot.blade.1" /* Raptor: the fast duelist template */,
  Cavalier: "tank.mounted.pole.1",
  "Horse Archer": "skirm.mounted.bow.2",
  Swordsman: "sword.foot.blade.1",
  Pyromancer: "caster.foot.art.1",
  Minstrel: "support.foot.spirit.1",
  Summoner: "summoner.foot.art.1",
  /* advanced classes */
  Sniper: "skirm.foot.bow.2",
  Berserker: "bruiser.foot.heavy.2",
  Witch: "caster.foot.art.2",
  Frostlord: "caster.foot.art.2",
  Stormlord: "caster.foot.art.2",
  Juggernaut: "knight.armour.heavy.2",
  Paladin: "knight.mounted.pole.2",
  Saint: "support.foot.spirit.2",
  Assassin: "rogue.foot.blade.2",
  Valkyrie: "shield.flying.pole.2",
  Hero: "skirm.foot.blade.2" /* Raptor ascended: still a duelist, and lances for the atlatl */,
  Warlord: "tank.mounted.heavy.2",
  Swordmaster: "sword.foot.blade.2",
  Pyrolord: "caster.foot.art.2",
  "Grand Summoner": "summoner.foot.art.2",
  Bard: "support.foot.spirit.2",
  Mercenary: "sword.foot.blade.2",
};
/* ASC_BONUS: stats each advanced cast class adds on ascending 
   (HP, Str, Mag, Skl, Spd, Lck, Def, Res) */
const ASC_BONUS = {
  Sniper: [2, 3, 0, 3, 2, 2, 1, 1],
  Berserker: [6, 5, 0, 2, 2, 0, 1, 0],
  Witch: [3, 0, 4, 2, 2, 0, 0, 4],
  Frostlord: [4, 0, 4, 1, 0, 0, 2, 4],
  Stormlord: [3, 0, 4, 1, 4, 0, 0, 2],
  Pyrolord: [4, 0, 5, 1, 1, 0, 2, 1],
  Juggernaut: [7, 4, 0, 1, 0, 0, 5, 1],
  Paladin: [5, 3, 0, 1, 2, 0, 3, 2],
  Warlord: [6, 4, 0, 1, 1, 0, 3, 1],
  Saint: [3, 0, 4, 2, 1, 0, 0, 5],
  Assassin: [2, 3, 0, 3, 4, 2, 0, 1],
  Valkyrie: [3, 3, 0, 1, 3, 0, 1, 4],
  Hero: [4, 3, 0, 2, 3, 0, 2, 1],
  Swordmaster: [2, 3, 0, 3, 5, 1, 0, 1],
  Bard: [3, 0, 3, 2, 3, 1, 1, 2],
  "Grand Summoner": [4, 0, 5, 2, 2, 0, 2, 4],
  /* classes that only ever join already advanced (Zwei, Kaya, Celestine) */
  Mercenary: [4, 5, 0, 2, 2, 0, 2, 0],
  "Horse Archer": [3, 2, 0, 2, 5, 0, 1, 1],
};
/* HORSE: the mounted characters' horses, named on their unit sheet */
const HORSE = { arthur: 'Gwydion', celestine: 'Haven', kaya: 'Evenstar' };
const horseOf = (u) => (u && u.cast && HORSE[u.cast]) || null;

/* CAST_GROWTH: each character's growth % per stat (HP, Str, Mag, Skl, Spd, Lck, Def, Res); each level-up raises a stat by 1 at that chance.
   0 = the attack stat they don't use (it never levels). A character missing here rolls 60-80% (GROWTH in 06-rules.js) */
/* Dec 2026: every growth but HP −10, and any 100 down to 85 (the cap) */
const CAST_GROWTH = {
  rook: [65, 70, 0, 85, 85, 85, 55, 50],
  seren: [90, 0, 60, 45, 45, 50, 50, 85],
  morrigan: [90, 0, 80, 65, 60, 60, 70, 85],
  yvaine: [80, 0, 70, 65, 60, 55, 55, 75],
  drecken: [65, 0, 75, 85, 65, 75, 45, 80],
  maelis: [65, 0, 85, 45, 55, 60, 50, 85],
  klaus: [65, 0, 80, 65, 60, 60, 55, 80],
  lysander: [65, 0, 85, 45, 50, 45, 45, 60],
  kili: [90, 55, 0, 85, 55, 70, 50, 70],
  jun: [70, 70, 0, 85, 85, 85, 55, 65],
  rhyn: [90, 65, 0, 65, 65, 80, 70, 80],
  raptor: [70, 60, 0, 80, 70, 60, 50, 50],
  vaar: [90, 85, 0, 65, 65, 60, 60, 50],
  arthur: [70, 60, 0, 65, 65, 60, 60, 60],
  kaya: [65, 55, 0, 50, 75, 60, 60, 70],
  zwei: [90, 85, 0, 80, 55, 55, 60, 55],
  aldric: [90, 55, 0, 55, 50, 50, 85, 50],
  celestine: [70, 65, 0, 65, 60, 85, 65, 55],
};
/* BASE_ADJ: small per-class tweaks on top of the role's base stats, in stat order */
/* CAST_HIT: extra Hit a character always has */
const CAST_HIT = { kili: 5 };
const BASE_ADJ = {
  Knight: [3, 0, 0, 0, 0, 0, -2, 0],
  Mender: [0, 0, 1, 0, 0, 0, 1, 0] /* Maelis: +1 Mag, +1 Def */,
  Mercenary: [0, 0, 0, 0, -6, 0, 0, 0] /* Zwei: a slow, heavy hitter (Spd 14 → 8) */,
  Fighter: [0, -1, 0, 0, 1, 0, 0, 0] /* Raptor: -1 Str, +1 Spd (four hits a round with Twin Fangs) */,
  Cultist: [0, 0, 0, 0, -1, 0, 0, 0] /* Morrigan: -1 Spd */,
};
const castCls = (n) => `G.${CAST_CLASSES[n]}.${n.replace(/ /g, "")}`;
for (const n in CAST_CLASSES) {
  const base = ensureCls("G." + CAST_CLASSES[n]);
  const C = Object.assign({}, CLS[base], { n });
  delete C.promo;
  if (ASC_BONUS[n]) C.bonus = ASC_BONUS[n];
  CLS[castCls(n)] = C;
}

/* ---- the characters ----
   cls: their class, wk: the weapon they hold.
   asc: one entry per ascension (wk: its weapon).
   swap: on ascending, these weapons in their bag change (keeps reforging).
   gain: on ascending, they're given this weapon too. Each character has one ascension. */
const CAST = [
  /* ---- starting roster ---- */
  {
    id: "kili",
    name: "Kili",
    cls: "Archer",
    wk: "longbow",
    joins: "start",
    asc: {
      Sniper: {
        wk: "hawkeyeBow",
      },
    },
  },
  {
    id: "vaar",
    name: "Vaar",
    cls: "Brawler",
    wk: "hatchet",
    joins: "start",
    asc: {
      Berserker: {
        wk: "reaverAxe",
      },
    },
  },
  {
    id: "morrigan",
    name: "Morrigan",
    cls: "Cultist",
    wk: "umbralSigil",
    joins: "start",
    asc: {
      Witch: {
      },
    },
  },
  {
    id: "yvaine",
    name: "Yvaine",
    cls: "Ice Mage",
    wk: "frostSigil",
    joins: "start",
    asc: {
      Frostlord: {
      },
    },
  },
  {
    id: "drecken",
    name: "Drecken",
    cls: "Elemental Mage",
    wk: "stormSigil",
    joins: "start",
    asc: {
      Stormlord: {
      },
    },
  },
  {
    id: "aldric",
    name: "Aldric",
    cls: "Knight",
    wk: "ironSpear",
    joins: "start",
    asc: {
      Juggernaut: {
      },
    },
  },
  {
    id: "maelis",
    name: "Maelis",
    cls: "Mender",
    wk: "mendingStaff",
    wk2: "dawnSigil",
    joins: "start",
    asc: {
      Saint: {},
    },
  },
  {
    id: "rook",
    name: "Rook",
    cls: "Rogue",
    wk: "twinDaggers",
    joins: "start",
    asc: {
      Assassin: {
        wk: "stiletto",
      },
    },
  },
  {
    id: "rhyn",
    name: "Rhyn",
    cls: "Shieldmaiden",
    wk: "wornSword",
    joins: "start",
    asc: {
      Valkyrie: {
      },
    },
  },
  {
    id: "raptor",
    name: "Raptor",
    cls: "Fighter",
    wk: "twinKhopesh",
    joins: "start",
    asc: {
      Hero: {
        wk: "twinKhopesh",
        gain: "atlatl",
      },
    },
  },
  /* ---- found during the run (joins:'tavern' only at the tavern, 'event' only through their own event,
     'tavernEvent' at the tavern or the caged traveller but never a recruit stop) ---- */
  {
    id: "arthur",
    name: "Arthur",
    cls: "Cavalier",
    wk: "ironSpear",
    joins: "start",
    asc: {
      Warlord: {
      },
    },
  },
  {
    id: "kaya",
    name: "Kaya",
    cls: "Horse Archer",
    wk: "horseBow" /* joins already advanced: her own Horse Bow */,
    joins: "act1",
  },
  {
    id: "jun",
    name: "Jun",
    cls: "Swordsman",
    wk: "wornSword",
    joins: "start",
    asc: {
      Swordmaster: {
        wk: "jadeJian",
      },
    },
  },
  {
    id: "klaus",
    name: "Klaus",
    cls: "Pyromancer",
    wk: "fireSigil",
    joins: "run",
    asc: {
      Pyrolord: {
      },
    },
  },
  {
    id: "lysander",
    name: "Lysander",
    cls: "Minstrel",
    wk: "lyre",
    joins: "event",
    asc: {
      Bard: {
      },
    },
  },
  /* ---- join after Act 1, already advanced ---- */
  {
    id: "celestine",
    name: "Celestine",
    cls: "Paladin",
    wk: "holySword",
    joins: "act1",
  },
  {
    id: "seren",
    name: "Seren",
    cls: "Summoner",
    familiar: "spiritFrog",
    wk: "runeCrook",
    joins: "run",
    asc: {
      "Grand Summoner": {
      },
    },
  },
  {
    id: "zwei",
    name: "Zwei",
    cls: "Mercenary",
    wk: "greatsword",
    joins: "act1",
  },
];
/* class names → class keys; each base class lists its ascensions for promotion */
CAST.forEach((c) => {
  const base = castCls(c.cls);
  c.cls = base;
  if (c.asc) {
    const asc = {};
    for (const n in c.asc) {
      const a = c.asc[n];
      asc[castCls(n)] = {
        n,
        wk: a.wk === undefined ? c.wk : a.wk,
        swap: a.swap,
        gain: a.gain,
      };
    }
    c.asc = asc;
    CLS[base].asc = [
      ...new Set([...(CLS[base].asc || []), ...Object.keys(asc)]),
    ];
    CLS[base].promo = CLS[base].asc[0];
  }
});
const castDef = (id) => CAST.find((c) => c.id === id);
/* ---- cast PNGs: art/cast/<id>/<class>-<pose>.png, hand-drawn ----
   Poses: idle, and the attack frames windup, swing, follow, critup; optional idle2, ready (READY_POSE), castup/cast (two-handed
   casting), <abilityId>-windup/-swing (one ability's own frames) and windup2/swing2/follow2 (a second weapon's strikes).
   An ascended class with no PNGs of its own uses the base class's. After adding or removing PNGs: node tools/export-art.mjs */
const castPngKey = (id, cls, pose) =>
  "cast/" +
  id +
  "/" +
  CLS[cls].n.toLowerCase().replace(/[^a-z0-9]+/g, "-") +
  "-" +
  pose;
/* an ascended class with no PNGs of its own yet uses the base class's (hand-drawn art arrives class by class) */
/* characters whose drawn idle is a relaxed pose: everywhere but the campfire they stand in this ready pose instead */
const READY_POSE = { rook: "ready", rhyn: "windup" };
function castPng(u, pose, rest) {
  if (!u || !u.cast) return null;
  if (pose === "idle" && !rest && READY_POSE[u.cast]) pose = READY_POSE[u.cast];
  const k = castPngKey(u.cast, u.cls, pose);
  if (ART_PNG.has(k)) return "art/" + k + ".png";
  const c = castDef(u.cast),
    b = c && CLS[c.cls] && castPngKey(u.cast, c.cls, pose);
  return b && ART_PNG.has(b) ? "art/" + b + ".png" : null;
}
/* weapon types: a cast class (and its ascensions) wields only the type its characters start with; Menders wield staves
   only (no sigils), and an ascension that gains a weapon (gain) adds that weapon's type */
{
  const W = {},
    add = (k, ts) => (
      (W[k] = W[k] || new Set()),
      ts.forEach((t) => W[k].add(t))
    );
  for (const c of CAST) {
    const ts =
      c.wk && IT[c.wk].t === "instrument"
        ? ["instrument"] /* Lysander: his lyre only, no staves */
        : c.cls.split(".")[1] === "support"
        ? ["spirit"]
        : [c.wk ? IT[c.wk].t : "spirit"];
    if (c.wk2) ts.push(IT[c.wk2].t); /* a second starting weapon adds its type (Maelis: sigils) */
    add(c.cls, ts);
    for (const k in c.asc) {
      add(k, ts);
      if (c.asc[k].gain) add(k, [IT[c.asc[k].gain].t]);
    }
  }
  for (const k in W) CLS[k].w = [...W[k]];
}

/* ---- making cast units and offering them during a run ----
   The Crossroads offers starting-roster characters; whoever you don't take can turn up later.
   Recruits, the caged traveller and the tavern draw from those plus the 'run' characters (the tavern also has its own);
   from Act 2 the 'act1' characters (already advanced) join the pool. Each character joins at most once a run (run.castUsed). */
function castUnit(id, lv) {
  const c = castDef(id),
    [, role, mv, , t] = c.cls.split("."),
    R = ROLES[role],
    M = MOVES[mv];
  if (t === "2") lv = 1; /* already-advanced characters join at Lv 5 (set below), like a unit that just ascended there */
  const s = R.b.slice();
  if (BASE_ADJ[CLS[c.cls].n])
    BASE_ADJ[CLS[c.cls].n].forEach((d, i) => (s[i] += d));
  if (M.st) M.st.forEach((d, i) => (s[i] = Math.max(0, s[i] + d)));
  if (t === "2" && CLS[c.cls].bonus)
    CLS[c.cls].bonus.forEach((d, i) => (s[i] += d));
  const g = CAST_GROWTH[id] || R.gr.map(([a, b]) => Math.round((a + b) / 2)),
    items = [];
  /* advanced joiners get the average growth of Lv 1 to 5 (their own growths), so they match a unit that ascended at Lv 5 */
  if (t === "2")
    g.forEach((p, i) => (s[i] += Math.round((p * (PROMO_LV - 1)) / 100)));
  if (c.wk) items.push({ k: c.wk, u: IT[c.wk].uses });
  if (c.wk2) items.push({ k: c.wk2, u: IT[c.wk2].uses }); /* a second starting weapon (Maelis's Dawn Sigil) */
  if (
    role === "support" &&
    c.wk !== "mendingStaff" &&
    CLS[c.cls].n !== "Minstrel"
  )
    /* Lysander sings rather than carrying a staff */ items.push({
      k: "mendingStaff",
      u: IT.mendingStaff.uses,
    });
  items.push({ k: "salve", u: IT.salve.uses });
  const u = {
    id: "c" + run.uid++,
    cast: id,
    name: c.name,
    cls: c.cls,
    team: "p",
    lv: 1,
    exp: 0,
    skill: (KITS[id] && KITS[id].passive) || PERSONAL[id] || pick(R.skills),
    skills: [],
    g,
    mov: CLS[c.cls].mov,
    items,
    acted: false,
    x: 0,
    y: 0,
  };
  ST.forEach((k, i) => (u[k] = s[i]));
  u.maxhp = u.hp;
  for (; u.lv < lv; u.lv++)
    ST.forEach((k, i) => {
      if (rand() * 100 < g[i]) {
        if (k === "hp") u.maxhp++;
        else u[k]++;
      }
    });
  if (t === "2") u.lv = PROMO_LV; /* their Lv 1-5 growth is already in their stats (above) */
  if (role === "summoner")
    u.familiar = c.familiar || pick(Object.keys(FAMILIARS));
  u.hp = u.maxhp;
  /* base-class characters who join from Act 2 on arrive ascended, into a random one of their classes (stats kept, bonus added) */
  if (t !== "2" && run && (run.act || 1) >= 2 && CLS[c.cls].asc) {
    const k = pick(CLS[c.cls].asc);
    promote(u, k);
    u.hp = u.maxhp;
  }
  return u;
}
/* who can turn up: where = 'recruit' (recruit node), 'event' (caged traveller), 'tavern' or 'act1' (the offer as Act 2 begins) */
function castPool(where) {
  const used = new Set([
      ...(run.castUsed || []),
      ...run.roster.map((u) => u.cast),
    ]),
    act = run.act || 1;
  return CAST.filter(
    (c) =>
      !used.has(c.id) &&
      (where === "act1"
        ? c.joins === "act1"
        : c.joins === "start" ||
          c.joins === "run" ||
          (where === "tavern" && c.joins === "tavern") ||
          ((where === "tavern" || where === "event") &&
            c.joins === "tavernEvent") ||
          (act >= 2 && c.joins === "act1")),
  );
}
/* n cast units for an offer, every eligible character equally likely. Anyone already offered this act (tavern, cage,
   recruit) is held back until there aren't enough unseen characters left to fill the offer */
function castOffer(n, lv, where) {
  const act = run.act || 1,
    seen = ((run.seen = run.seen || {})[act] = run.seen[act] || []),
    pool = castPool(where);
  const pick = [
    ...shuffle(pool.filter((c) => !seen.includes(c.id))),
    ...shuffle(pool.filter((c) => seen.includes(c.id))),
  ].slice(0, n);
  for (const c of pick) if (!seen.includes(c.id)) seen.push(c.id);
  return pick.map((c) => castUnit(c.id, lv));
}
/* call when a unit joins the squad, so that character isn't offered again this run */
function castJoined(u) {
  if (u && u.cast) (run.castUsed = run.castUsed || []).push(u.cast);
}
/* on ascending: swap the listed weapon for the ascension's one (keeps the slot) */
function castSwap(u, to) {
  const c = u.cast && castDef(u.cast),
    a = c && c.asc[to];
  if (!a) return;
  if (a.swap) {
    const sw = typeof a.swap === "string" ? { [a.swap]: a.wk } : a.swap,
      it = u.items.find((i) => sw[IT[i.k].base || i.k]);
    if (it) {
      const f = IT[it.k].forge || 0,
        to = sw[IT[it.k].base || it.k];
      it.k = f ? ensureIt(to + "~" + f) : to;
      it.u = IT[to].uses;
    }
  }
  if (a.gain && !u.items.some((i) => (IT[i.k].base || i.k) === a.gain)) {
    if (u.items.length >= 5) {
      const j = u.items.findIndex((i) => IT[i.k].t === "item");
      if (j >= 0) u.items.splice(j, 1);
    }
    if (u.items.length < 5) u.items.push({ k: a.gain, u: IT[a.gain].uses });
  }
}
