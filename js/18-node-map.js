/* The branching node map and its screen */
/* ---- node map ----
   Acts 1 and 2: 15 floors, then a camp and the boss, laid out like Slay the Spire's map: 5-6 paths climb a 6-column grid,
   stepping up, up-left or up-right without crossing, so rows hold different numbers of rooms and paths split and merge.
   3-4 starting rooms, and at least 2 diamonds (a room that splits in two and joins back up two floors later).
   Fixed floors (FIXED_FL): 1 is a battle, 8 a treasure room, and every TAVERN_EVERY floors a tavern (4 and 12, where one room is an armoury); taverns
   aren't rolled anywhere else. Every other room is rolled from ROOM_W, with its rules: no camp before floor 4, no elite before floor 6,
   no camp on floor 14 (a camp follows 15), and no elite or camp twice in a row on any path. On top of the odds, every
   route must pass ROUTE_OK: 5-8 fights (elites count) and at least one camp. Act 3 stays a short straight road. */
const FLOORS = 15,
  COLS = 6,
  TREASURE_FL = 8,
  TAVERN_EVERY = 4,
  ROWS = FLOORS - 1,
  FIGHTS = [5, 8];
/* the room a floor always has, or null if it's rolled. TAVERN_EVERY=0 puts taverns back in the rolls (add tavern to ROOM_W) */
const fixedRoom = (fl) =>
  fl === 1
    ? "battle"
    : fl === TREASURE_FL
      ? "treasure"
      : TAVERN_EVERY && fl % TAVERN_EVERY === 0
        ? "tavern"
        : null;
/* ROOM_W: relative chance of each room type when a room is rolled (out of 100). NO_REPEAT: types that can't come twice in a row. */
const ROOM_W = { battle: 35, event: 35, rest: 12, elite: 18 },
  NO_REPEAT = ["elite", "rest", "tavern"];
const NODE_N = {
  tavern: "Tavern",
  armoury: "Armoury",
  battle: "Battle",
  elite: "Elite",
  recruit: "Recruit",
  rest: "Rest",
  event: "Event",
  treasure: "Treasure",
  boss: "Boss",
};
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/* can room t go on floor fl, coming from a room of type prev? */
function roomOk(t, fl, prev) {
  if (t === "elite" && fl < 6) return false;
  if (t === "rest" && fl < 4) return false;
  if (t === "rest" && fl === FLOORS - 1) return false;
  return !(prev === t && NO_REPEAT.includes(t));
}
/* does every route pass? Worked from the top down: each room keeps the fewest/most fights and fewest camps on any route above it */
function routesOk(rows) {
  let up = null;
  for (let r = rows.length - 1; r >= 0; r--)
    up = rows[r].map((n) => {
      const f = n.t === "battle" || n.t === "elite" ? 1 : 0,
        c = n.t === "rest" ? 1 : 0,
        nx = n.next.map((j) => up[j]);
      return nx.length
        ? {
            lo: f + Math.min(...nx.map((x) => x.lo)),
            hi: f + Math.max(...nx.map((x) => x.hi)),
            c: c + Math.min(...nx.map((x) => x.c)),
          }
        : { lo: f, hi: f, c };
    });
  return up.every((x) => x.lo >= FIGHTS[0] && x.hi <= FIGHTS[1] && x.c >= 1);
}
/* the shape: rows of {c (column), next:[indices in the row above]} */
function genLayout() {
  for (let k = 0; k < 500; k++) {
    const starts = shuffle([...Array(COLS).keys()]).slice(0, ri(3, 4)),
      paths = [
        ...starts,
        ...Array.from({ length: ri(5, 6) - starts.length }, () => pick(starts)),
      ],
      E = new Set();
    for (let c of paths)
      for (let r = 0; r < ROWS - 1; r++) {
        const opts = shuffle(
          [c - 1, c, c + 1].filter(
            (d) =>
              d >= 0 &&
              d < COLS &&
              !(d === c + 1 && E.has(`${r},${c + 1},${c}`)) &&
              !(d === c - 1 && E.has(`${r},${c - 1},${c}`)),
          ),
        );
        const d = opts[0];
        E.add(`${r},${c},${d}`);
        c = d;
      }
    const cols = Array.from({ length: ROWS }, () => new Set());
    starts.forEach((c) => cols[0].add(c));
    for (const e of E) {
      const [r, , d] = e.split(",").map(Number);
      cols[r + 1].add(d);
    }
    const rows = cols.map((s) =>
      [...s].sort((a, b) => a - b).map((c) => ({ c, next: [] })),
    );
    for (const e of E) {
      const [r, c, d] = e.split(",").map(Number);
      rows[r]
        .find((n) => n.c === c)
        .next.push(rows[r + 1].findIndex((n) => n.c === d));
    }
    rows.forEach((row) => row.forEach((n) => n.next.sort((a, b) => a - b)));
    if (rows.some((row) => row.length < 2 || row.length > 5)) continue;
    /* diamonds: a room with two ways up that meet again on the floor after */
    let dia = 0;
    rows.slice(0, -2).forEach((row, r) =>
      row.forEach((n) => {
        if (n.next.length < 2) return;
        const a = new Set();
        n.next.forEach((j) =>
          rows[r + 1][j].next.forEach((q) => (a.has(q) ? dia++ : a.add(q))),
        );
      }),
    );
    if (dia >= 2) return rows;
  }
  return null;
}
function fillRooms(rows) {
  const par = rows.map((row, r) =>
      row.map((_, i) =>
        r ? rows[r - 1].filter((p) => p.next.includes(i)) : [],
      ),
    );
  for (let k = 0; k < 400; k++) {
    rows.forEach((row, r) =>
      row.forEach((n, i) => {
        const fl = r + 1,
          fx = fixedRoom(fl);
        if (fx) {
          n.t = fx;
          return;
        }
        const W = ROOM_W,
          tot = Object.values(W).reduce((a, b) => a + b);
        n.t = "battle";
        for (let q = 0; q < 60; q++) {
          let x = rand() * tot,
            t = "battle";
          for (const [y, w] of Object.entries(W))
            if ((x -= w) < 0) {
              t = y;
              break;
            }
          if (par[r][i].every((p) => roomOk(t, fl, p.t))) {
            n.t = t;
            break;
          }
        }
      }),
    );
    if (routesOk(rows)) return true;
  }
  return false;
}
function genMap() {
  /* act 3 is a straight road: tavern, elite, an act-3 event, camp, then the Crystal Heart */
  if (((run && run.act) || 1) >= 3) {
    const rows = ["tavern", "elite", "event", "rest", "boss"].map((t, r, a) => [
      { t, x: 50, next: r < a.length - 1 ? [0] : [] },
    ]);
    return { rows };
  }
  let rows = null;
  for (let k = 0; k < 50 && !rows; k++) {
    const L = genLayout();
    if (L && fillRooms(L)) rows = L;
  }
  rows.forEach((row) => row.forEach((n) => (n.x = 10 + n.c * 16 + ri(-3, 3))));
  /* each tavern floor (4 and 12) with 2+ rooms swaps one of them for an armoury */
  rows.forEach((row) => {
    if (row.length > 1 && row.every((n) => n.t === "tavern"))
      row[Math.floor(rand() * row.length)].t = "armoury";
  });
  rows.push(
    [{ t: "rest", x: 50, next: [0] }],
    [{ t: "boss", x: 50, next: [] }],
  );
  rows[ROWS - 1].forEach((n) => (n.next = [0]));
  return { rows };
}
const RUN_LEN = ROWS + 2;
/* floors in the current act's map (act 3 is shorter) */
const actLen = () =>
  run && run.map && run.map.rows ? run.map.rows.length : RUN_LEN;
/* difficulty runs on a 10-floor scale whatever the map length */
const flScale = (n) => Math.round(((n || 1) * 10) / RUN_LEN);
const NODE_IC = {};
/* battles from floor 2 on are sometimes defend maps (about 1 in 4, where the region has a town map). Decided by the seed; not shown on the map (a surprise) */
/* relic icons in the side panel: hovering or focusing one shows its name and effect underneath */
document.addEventListener("pointerover", relInfo);
document.addEventListener("focusin", relInfo);
function relInfo(e) {
  const el = e.target.closest && e.target.closest(".ns-rel"),
    box = document.querySelector(".nm-side .ns-rinfo");
  if (!box) return;
  if (el) box.innerHTML = `<b>${RELICS[el.dataset.rk].n}</b>${RELICS[el.dataset.rk].d}`;
  else if (!e.target.closest || !e.target.closest(".ns-rels")) box.innerHTML = "";
}
function nodeDef(r, i) {
  const N = run.map.rows[r][i];
  if (N.t !== "battle" || r < 1 || !MAPS["town_" + actBiome().id]) return false;
  const h = (Math.imul((run.seed | 0) ^ ((run.act || 1) * 7919), 2654435761) ^ Math.imul(r + 1, 40503) ^ Math.imul(i + 1, 97)) >>> 0;
  return h % 4 === 0;
}
function nodeIcon(t) {
  if (t === "boss") return bossIcon();
  return (
    NODE_IC[t] ||
    (NODE_IC[t] =
      t === "battle"
        ? swordsArt()
        : t === "elite"
          ? eliteArt()
          : t === "rest"
            ? ART_PNG.has("nodes/rest-map")
              ? "art/nodes/rest-map.png"
              : campArt()
            : t === "treasure"
              ? chestArt()
              : t === "armoury"
                ? "art/nodes/armoury.png"
              : t === "tavern"
                ? ART_PNG.has("nodes/tavern")
                  ? "art/nodes/tavern.png"
                  : mugArt()
                : t === "event"
                  ? eventArt()
                  : t === "recruit"
                    ? recruitArt()
                    : bossIcon())
  );
}
function recruitArt() {
  return art("nodes/recruit");
}
function bossIcon() {
  const B = actBiome();
  return monPng(B.boss.cls, "idle", B.boss.sz || 2);
}
/* bosses drawn small in their frame, scaled up on the boss node so they fill the crystal like the others */
const BOSS_NODE = { HollowBear: "translate(6%, -24%) scale(1.3)" };
const bossNodeStyle = () => {
  const t = BOSS_NODE[actBiome().boss.cls];
  return t ? ` style="transform:${t}"` : "";
};
function reachable() {
  const M = run.map.rows;
  if (!run.pos) return M[0].map((_, i) => ({ r: 0, i }));
  const n = M[run.pos.r][run.pos.i];
  return run.pos.r + 1 < M.length
    ? n.next.map((i) => ({ r: run.pos.r + 1, i }))
    : [];
}
const mapEl = document.createElement("div");
mapEl.className = "nmap";
mapEl.hidden = true;
document.body.appendChild(mapEl);
/* preview: look at the map without moving (nothing can be picked); a string is the close button's label.
   Used from the Crossroads (true) and mid-battle ('Back to the battle'). In dev mode every room can be picked. */
/* Watermelon: +2 max HP for everyone, joiners included (marked so it's only given once) */
function relicHp() {
  if (!R("watermelon")) return;
  for (const u of run.roster || []) if (!u.melon) { u.melon = 1; u.maxhp += 2; u.hp += 2; }
}
function mapScreen(preview) {
  relicHp();
  const M = run.map.rows,
    RH = 92,
    H = (M.length + 1) * RH + 124,
    anyRoom = !preview && settings.dev,
    ok = preview
      ? []
      : anyRoom
        ? M.flatMap((row, r) => row.map((_, i) => ({ r, i })))
        : reachable(),
    isOk = (r, i) => ok.some((o) => o.r === r && o.i === i);
  const Y = (r) => H - 36 - (r + 1) * RH - (r === M.length - 1 ? 50 : 0),
    vis = new Set((run.path || []).map((p) => p.r + "," + p.i));
  /* rooms you can still get to from here (all of them before the first step); the rest, and their trails, are greyed out */
  const live = new Set();
  if (!run.pos) M.forEach((row, r) => row.forEach((_, i) => live.add(r + "," + i)));
  else
    for (let st = [[run.pos.r, run.pos.i]]; st.length; ) {
      const [r, i] = st.pop();
      if (live.has(r + "," + i)) continue;
      live.add(r + "," + i);
      (M[r][i].next || []).forEach((j) => M[r + 1] && st.push([r + 1, j]));
    }
  const nodes =
    M.map((row, r) =>
      row
        .map((n, i) => {
          const cur = run.pos && run.pos.r === r && run.pos.i === i,
            c = [
              "nd",
              "n-" + n.t,
              isOk(r, i) ? "ok" : "",
              vis.has(r + "," + i) ? "vis" : "",
              !live.has(r + "," + i) && !vis.has(r + "," + i) ? "gone" : "",
              cur ? "cur" : "",
            ].join(" ");
          return `<button type="button" class="${c}" style="left:${n.x}%;top:${Y(r)}px" data-n="${r},${i}" ${isOk(r, i) ? "" : 'tabindex="-1"'} aria-label="${NODE_N[n.t]}${cur ? " (you are here)" : ""}"><img ${picAttrs(nodeIcon(n.t), n.t === "boss" ? 116 : 24)}${n.t === "boss" ? bossNodeStyle() : ""} alt="">${cur ? `<i class="nflag"><img src="${flagArt()}" alt=""></i>` : ""}</button>`;
        })
        .join(""),
    ).join("") +
    `<button type="button" class="nd n-start ${run.pos ? "vis" : "cur"}" style="left:50%;top:${Y(-1)}px" data-start="1" aria-label="Start"><img src="${flagArt()}" alt=""></button>`;
  mapEl.innerHTML = `<div class="nm-head"><span class="nm-seed">${seedTag(run.seed)}</span>${run.asc ? `<div class="eyebrow">Ascension ${run.asc}</div>` : ""}<h2>${actBiome().n}</h2>${anyRoom ? '<div class="eyebrow gold">Dev: pick any room</div>' : ""}${preview ? `<button type="button" class="go nm-close" data-close="1">${typeof preview === "string" ? preview : "Back to the Crossroads"}</button>` : ""}</div>
    <div class="nm-scroll"><div class="nm-board" style="height:${H}px"><svg class="nm-trails" width="100%" height="${H}"></svg>${nodes}</div></div>
    ${(run.relics || []).length || (run.meals || []).length ? `<div class="nm-relics">${(run.relics || []).map((k) => `<button type="button" class="rl" data-rel="${k}" aria-label="${RELICS[k].n}"><img src="${relicArt(k)}" alt=""></button>`).join("")}${(run.meals || []).map((x) => `<button type="button" class="rl ml" data-meal="${x.id}" aria-label="${MEALS[x.id].n}"><img src="${mealArt(x.id)}" alt=""><i>${x.n}</i></button>`).join("")}</div>` : ""}
    <aside class="nm-side"><div class="ns-gold"><img src="${coinArt()}" alt="">${gold()} gold</div>
      <div class="ns-h gold">Relics${(run.relics || []).length ? ` · ${run.relics.length}` : ""}</div>${(run.relics || []).length ? `<div class="ns-rels">${run.relics.map((k) => `<span class="ns-rel" tabindex="0" data-rk="${k}"><img src="${relicArt(k)}" alt="${RELICS[k].n}"></span>`).join("")}</div><div class="ns-rinfo" aria-live="polite"></div>` : ""}
      ${(run.meals || []).length ? `<div class="ns-h">Meals</div>${run.meals.map((x) => `<div class="ns-row"><img src="${mealArt(x.id)}" alt=""><span><b>${MEALS[x.id].n}</b>${MEALS[x.id].d} · ${x.n} fight${x.n > 1 ? "s" : ""} left</span></div>`).join("")}` : ""}</aside>
    <div class="nm-info"></div>
    <aside class="nm-side nm-unit" hidden></aside>
    <section class="nm-party"><div class="ns-h">Units and inventory</div><div class="nm-squad">${run.roster.map((u, ui) => `<div data-u="${ui}" role="button" tabindex="0"><img src="${uSpr(u)}" alt=""><span>${u.name}</span><small>Lv ${u.lv}</small>${squadHp(u)}</div>`).join("")}</div></section>`;
  tip(
    "map",
    "The road ahead",
    "Click a glowing room to see what it is, then click it again to go there. 15 floors: fights (the red skull is an elite), events and camps that heal, with a tavern every 4 floors and a treasure room halfway. Then a camp and the boss.",
  );
  mapEl.hidden = false;
  mapEl.style.background = `radial-gradient(ellipse at 50% 0%,${actBiome().bg},#121018 72%)`;
  mapEl._trails = () => drawTrails(M, Y, vis, live);
  mapEl._trails();
  const sc = mapEl.querySelector(".nm-scroll"),
    focus = !anyRoom && ok[0] ? Y(ok[0].r) : run.pos ? Y(run.pos.r) : H;
  sc.scrollTop = Math.max(0, focus - sc.clientHeight / 2);
  /* the unit panel floats over the map; click the unit again, the ✕, anywhere off the panel, Esc or right-click to close it */
  const closeUnit = () => {
    const box = mapEl.querySelector(".nm-unit");
    if (box) box.hidden = true;
    mapEl
      .querySelectorAll(".nm-squad .on")
      .forEach((x) => x.classList.remove("on"));
  };
  mapEl.oncontextmenu = (e) => {
    e.preventDefault();
    closeUnit();
  };
  mapEl.onkeydown = null;
  if (!mapEl._esc) {
    mapEl._esc = 1;
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mapEl.hidden && mapEl._close) mapEl._close();
    });
  }
  mapEl._close = closeUnit;
  return new Promise((res) => {
    let sel = null;
    mapEl.onclick = (e) => {
      if (e.target.closest("[data-ux]")) {
        closeUnit();
        return;
      }
      const nt = e.target.closest("[data-nutab]");
      if (nt) {
        /* Stats / Growths tabs in the unit panel */
        const box = nt.closest(".nm-unit");
        box.querySelectorAll("[data-nutab]").forEach((b) => {
          b.classList.toggle("on", b === nt);
          b.setAttribute("aria-selected", b === nt);
        });
        box.querySelectorAll("[data-nupane]").forEach((p) => (p.hidden = p.dataset.nupane !== nt.dataset.nutab));
        return;
      }
      if (!e.target.closest(".nm-unit,[data-u]")) closeUnit();
      if (preview && e.target.closest("[data-equip],[data-drop],[data-salve]"))
        return; /* no changing kit while only looking */
      if (e.target.closest("[data-close]")) {
        mapEl.onclick = null;
        mapEl.hidden = true;
        sfx("cancel");
        return res(null);
      }
      const eq = e.target.closest("[data-equip]");
      if (eq) {
        const u = run.roster[+eq.dataset.uu],
          it = u.items.splice(+eq.dataset.equip, 1)[0];
        u.items.unshift(it);
        sfx("equip");
        saveGame();
        const side = eq.closest(".nm-side,.nm-info");
        if (side) side.innerHTML = unitBox(u);
        toast(`${u.name} equips the ${IT[it.k].n}`);
        return;
      }
      const dr = e.target.closest("[data-drop]");
      if (dr) {
        const u = run.roster[+dr.dataset.uu],
          i = +dr.dataset.drop,
          it = u.items[i],
          side = dr.closest(".nm-side,.nm-info");
        modal(
          `<h2>Drop the ${IT[it.k].n}?</h2><p>${u.name} leaves it behind. It’s gone for good.</p><div class="mbtns"><button type="button" data-m="no">Keep it</button><button type="button" class="go" data-m="yes">Drop it</button></div>`,
        ).then((m) => {
          if (m !== "yes" || u.items[i] !== it || eqIdx(u) === i) return;
          u.items.splice(i, 1);
          sfx("tick");
          saveGame();
          if (side && side.isConnected) side.innerHTML = unitBox(u);
          toast(`${u.name} drops the ${IT[it.k].n}`);
        });
        return;
      }
      const sv = e.target.closest("[data-salve]");
      if (sv) {
        const u = run.roster[+sv.dataset.uu],
          it = u.items[+sv.dataset.salve],
          amt = Math.min(salveAmt(it.k), u.maxhp - u.hp);
        u.hp += amt;
        it.u--;
        if (it.u <= 0) u.items.splice(+sv.dataset.salve, 1);
        sfx("heal");
        saveGame();
        sv.closest(".nm-side,.nm-info").innerHTML = unitBox(u);
        const sm = mapEl.querySelector(
          `.nm-squad [data-u="${+sv.dataset.uu}"] .sq-hp`,
        );
        if (sm) sm.outerHTML = squadHp(u);
        toast(`${u.name} recovers ${amt} HP`);
        return;
      }
      const su = e.target.closest("[data-u]");
      if (su) {
        const u = run.roster[+su.dataset.u],
          box = mapEl.querySelector(".nm-unit");
        sfx("select");
        if (su.classList.contains("on") && !box.hidden) {
          closeUnit();
          return;
        }
        mapEl
          .querySelectorAll(".nm-squad .on")
          .forEach((x) => x.classList.remove("on"));
        su.classList.add("on");
        box.hidden = false;
        box.innerHTML = unitBox(u);
        return;
      }
      const ml = e.target.closest("[data-meal]");
      if (ml) {
        const X = MEALS[ml.dataset.meal],
          n = run.meals.find((m) => m.id === ml.dataset.meal).n;
        mapEl.querySelector(".nm-info").innerHTML =
          `<b>${X.n}.</b> ${X.d} for ${n} more fight${n > 1 ? "s" : ""}.`;
        return;
      }
      const rl = e.target.closest("[data-rel]");
      if (rl) {
        const X = RELICS[rl.dataset.rel];
        mapEl.querySelector(".nm-info").innerHTML = `<b>${X.n}.</b> ${X.d}`;
        return;
      }
      const b = e.target.closest(".nd.ok");
      if (b) {
        const [r, i] = b.dataset.n.split(",").map(Number),
          t = M[r][i].t;
        if (sel === b.dataset.n) {
          mapEl.onclick = null;
          sfx("select");
          return res({ r, i });
        }
        sel = b.dataset.n;
        mapEl
          .querySelectorAll(".nd.pick")
          .forEach((x) => x.classList.remove("pick"));
        b.classList.add("pick");
        sfx("tick");
        mapEl.querySelector(".nm-info").innerHTML = "";
        return;
      }
      const st = e.target.closest("[data-start]");
      if (st && preview) {
        mapEl.onclick = null;
        mapEl.hidden = true;
        sfx("select");
        return res(null);
      }
      if (st) {
        mapEl.querySelector(".nm-info").innerHTML =
          (run.act || 1) === 1
            ? "<b>The Crossroads.</b> Where the run began."
            : `<b>The road in.</b> Where you entered ${theN(actBiome())}.`;
        return;
      }
      const any = e.target.closest(".nd");
      if (any) {
        const [r, i] = any.dataset.n.split(",").map(Number),
          t = M[r][i].t;
        mapEl.querySelector(".nm-info").innerHTML = "";
      }
    };
  });
}

/* the paths between rooms: curving jagged veins. Drawn in pixels.
   Each trail's bend comes from its rooms' positions, so it's the same every time the map opens.
   Walked trails are black; trails you can still take are dark red with crystal shards; ones you can't reach any more are faded grey. */
function drawTrails(M, Y, vis, live) {
  const svg = mapEl.querySelector(".nm-trails");
  if (!svg) return;
  const W = svg.parentNode.clientWidth,
    H = +svg.getAttribute("height");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const hsh = (a, b, c) => {
    const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453;
    return v - Math.floor(v);
  };
  let out = "";
  const trail = (x1, y1, x2, y2, walked, gone, seed) => {
    const dx = x2 - x1,
      dy = y2 - y1,
      L0 = Math.hypot(dx, dy),
      px = -dy / L0,
      py = dx / L0,
      h = hsh(...seed),
      a = (10 + h * 16) * (h < 0.5 ? -1 : 1),
      b = hsh(seed[2], seed[0], seed[1]) < 0.5 ? 1 : -0.6;
    const c1 = [x1 + dx * 0.33 + px * a, y1 + dy * 0.33 + py * a],
      c2 = [x1 + dx * 0.66 + px * a * b, y1 + dy * 0.66 + py * a * b],
      at = (t) => {
        const u = 1 - t;
        return [
          u * u * u * x1 +
            3 * u * u * t * c1[0] +
            3 * u * t * t * c2[0] +
            t * t * t * x2,
          u * u * u * y1 +
            3 * u * u * t * c1[1] +
            3 * u * t * t * c2[1] +
            t * t * t * y2,
        ];
      };
    const pts = [];
    for (let i = 0; i <= 60; i++) pts.push(at(i / 60));
    let len = 0,
      next = 26,
      k = 0;
    const lens = [0];
    for (let i = 1; i < pts.length; i++)
      lens.push(
        (len += Math.hypot(
          pts[i][0] - pts[i - 1][0],
          pts[i][1] - pts[i - 1][1],
        )),
      );
    /* a jagged vein through the trimmed curve, with crystal shards budding off it every ~22px, alternating sides */
    const st = walked ? "walked" : gone ? "gone" : "live",
      cShard = "#e8564a",
      cBase = { walked: "#141010", live: "#4a0808", gone: "#7a6e5e" }[st],
      cCore = { walked: "#3a3230", live: "#8a1616", gone: "#a89a86" }[st],
      op = { walked: 1, live: 0.75, gone: 0.35 }[st],
      vp = [];
    /* crystal shards bud off the vein every ~22px, alternating sides: only on trails you can still take */
    let sh = 0,
      nextS = st === "live" ? 34 : Infinity;
    for (let i = 0; i < pts.length; i++) {
      if (lens[i] < 24 || lens[i] > len - 24) continue;
      const j = i === 0 ? 1 : i,
        ang = Math.atan2(pts[j][1] - pts[j - 1][1], pts[j][0] - pts[j - 1][0]),
        w = (hsh(seed[0] + i, seed[1], seed[2]) - 0.5) * 3.2;
      const x = pts[i][0] - Math.sin(ang) * w,
        y = pts[i][1] + Math.cos(ang) * w;
      if (i % 3 === 0 || !vp.length) vp.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      if (lens[i] >= nextS && lens[i] < len - 30) {
        const side = sh++ % 2 ? 1 : -1,
          a2 = ang + side * (0.5 + hsh(i, seed[2], seed[0]) * 0.6),
          L = 7 + hsh(seed[1], i, seed[0]) * 5,
          wd = 2.6;
        const tx = x + Math.cos(a2) * L,
          ty = y + Math.sin(a2) * L,
          mx = x + Math.cos(a2) * L * 0.45,
          my = y + Math.sin(a2) * L * 0.45,
          nx = -Math.sin(a2) * wd,
          ny = Math.cos(a2) * wd;
        out += `<polygon points="${x.toFixed(1)},${y.toFixed(1)} ${(mx + nx).toFixed(1)},${(my + ny).toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)} ${(mx - nx).toFixed(1)},${(my - ny).toFixed(1)}" fill="${cShard}" opacity="${op}"/>`;
        nextS += 22;
      }
    }
    //Jagged line tech
    // two side corners, 45% of the way out and pushed ±wd px sideways (mx+nx, my+ny)
    if (vp.length > 1) {
      const d = vp.join(" ");
      out =
        `<polyline points="${d}" fill="none" stroke="${cBase}" stroke-width="3.4" stroke-linejoin="bevel" opacity="${op}"/><polyline points="${d}" fill="none" stroke="${cCore}" stroke-width="1.3" stroke-linejoin="bevel" opacity="${op}"/>` +
        out;
    }
  };
  M.forEach((row, r) =>
    row.forEach((n, i) =>
      n.next.forEach((j) => {
        const m = M[r + 1] && M[r + 1][j];
        if (m)
          trail(
            (n.x * W) / 100,
            Y(r),
            (m.x * W) / 100,
            Y(r + 1),
            vis.has(r + "," + i) && vis.has(r + 1 + "," + j),
            !(live.has(r + "," + i) || vis.has(r + "," + i)) || !live.has(r + 1 + "," + j),
            [r, i, j],
          );
      }),
    ),
  );
  M[0].forEach((n, i) =>
    //Bézier curve
    trail(W / 2, Y(-1), (n.x * W) / 100, Y(0), vis.has("0," + i), !!run.pos && !vis.has("0," + i), [-1, 0, i]),
  );
  svg.innerHTML = out;
}
addEventListener("resize", () => {
  if (!mapEl.hidden && mapEl._trails) mapEl._trails();
});
/* HP under each squad member on the map: a bar (green, amber below half, red below a quarter) and the number */
const squadHp = (u) => {
  const f = u.hp / u.maxhp;
  return `<span class="sq-hp${f < 0.25 ? " lo" : f < 0.5 ? " mid" : ""}"><i><b style="width:${f * 100}%"></b></i><em>${u.hp}/${u.maxhp}</em></span>`;
};
const unitBox = (u) =>
  `<button type="button" class="nu-x" data-ux="1" aria-label="Close">✕</button>${unitDetail(u)}`;
/* a unit's growth % for a stat: a character's own (CAST_GROWTH), or what other allies rolled at their first level-up (null until then) */
const growthOf = (u, k) => {
  const cg = u.cast && CAST_GROWTH[u.cast];
  return cg ? cg[ST.indexOf(k)] : u.gro ? u.gro[k] : null;
};
/* a unit's full details for the map screen: stats (or growths), skills and items */
function unitDetail(u) {
  const C = CLS[u.cls],
    sk = [u.skill, ...(u.skills || []).map((x) => x.id)].filter(Boolean);
  return `<div class="nu-head"><img src="${portrait(u)}" alt=""><div><b>${u.name}</b><span>${C.n} · Lv ${u.lv} · ${u.exp} EXP</span><span>HP ${u.hp}/${u.maxhp} · Move ${u.mov}</span>${horseOf(u) ? `<span>Horse: ${horseOf(u)}</span>` : ""}</div></div>
  <div class="opt-tabs nu-tabs" role="tablist">${[["st", "Stats"], ["gr", "Growths"]].map(([k, l]) => `<button type="button" role="tab" data-nutab="${k}" class="${k === "st" ? "on" : ""}" aria-selected="${k === "st"}">${l}</button>`).join("")}</div>
  <div class="nu-stats" data-nupane="st">${shown(u)
    .filter((k) => k !== "hp")
    .map((k) => `<div><span>${SL[k]}</span><b>${u[k]}</b></div>`)
    .join("")}</div>
  <div class="nu-stats" data-nupane="gr" hidden>${shown(u)
    .map((k) => `<div><span>${SL[k]}</span><b>${growthOf(u, k) ?? "?"}${growthOf(u, k) == null ? "" : "%"}</b></div>`)
    .join("")}</div>
  <div class="ns-h">Skills</div>${sk.map((id, i) => `<div class="ns-row"><span><b>${SKILLS[id].n}${i === 0 ? " (personal)" : ""}</b>${SKILLS[id].d}</span></div>`).join("")}
  <div class="ns-h">Items</div>${u.items.map((it, ii, _a, ei = eqIdx(u)) => `<div class="ns-row${ii === ei ? " eqd" : ""}"><img src="${icon(it.k)}" alt=""><span>${itemText(it.k).replace("</b> · ", "</b>")}${IT[it.k].t === "item" ? ` <span class="uses">${it.u}/${IT[it.k].uses}</span>` : ""}</span>${IT[it.k].t === "item" && u.hp < u.maxhp ? `<button type="button" class="mini go" data-salve="${ii}" data-uu="${run.roster.indexOf(u)}">Use</button>` : ""}${ii === ei ? '<span class="ns-eq">Equipped</span>' : `${isWpn(it.k) && canUse(u, it.k) ? `<button type="button" class="mini go" data-equip="${ii}" data-uu="${run.roster.indexOf(u)}">Equip</button>` : ""}<button type="button" class="mini ns-drop" data-drop="${ii}" data-uu="${run.roster.indexOf(u)}" aria-label="Drop ${IT[it.k].n}">Drop</button>`}</div>`).join("") || '<p class="ns-none">No items.</p>'}
  <div class="ns-h">Wields</div><p class="ns-none">${C.w.map((t) => TN[t]).join(", ")}</p>`;
}
/* the Campsite: Rhi's campfire scene with the squad around the fire. Rest heals everyone, then one unit trains */
const campEl = document.createElement("div");
campEl.className = "tav ev cp";
campEl.hidden = true;
document.body.appendChild(campEl);
const CAMP_SPOTS = [[36, 22], [64, 22], [25, 13], [75, 13], [42, 6], [58, 6]]; /* left %, bottom %: either side of the fire, front row lowest */
async function restNode() {
  const train = R("bedroll") ? 60 : 30;
  const box = (text, opts) =>
    `<div class="tv-name">Campsite</div><p class="tv-text">${text}</p><div class="tv-opts">${opts.map(([k, l, sub]) => `<button type="button" class="tv-o" data-c="${k}">${l}${sub ? `<span>${sub}</span>` : ""}</button>`).join("")}</div>`;
  campEl.innerHTML = `<div class="tv-scene"><img class="tv-bg" src="${art("scenes/campfire")}" alt="">${run.roster
    .map((u, i) => {
      const [x, y] = CAMP_SPOTS[i % CAMP_SPOTS.length];
      return `<button type="button" class="mu" data-c="t${i}" style="left:${x}%;bottom:${y}%;z-index:${40 - y}" aria-label="${u.name}" disabled><img src="${(u.cast && castPng(u, "idle", true)) || uSpr(u)}" alt=""${x > 50 ? ' class="fl"' : ""}><span>${u.name}</span></button>`;
    })
    .join("")}</div><div class="tv-box"></div>`;
  const ask = (text, opts) => {
    campEl.querySelector(".tv-box").innerHTML = box(text, opts);
    campEl.hidden = false;
    return new Promise((res) => {
      campEl.onclick = (e) => {
        const b = e.target.closest("[data-c]");
        if (!b || b.disabled) return;
        sfx("tick");
        res(b.dataset.c);
      };
    });
  };
  const trainText = `Everyone is rested. Choose one unit to train: they gain ${train} EXP.`,
    trainOpts = run.roster.map((u, i) => [`t${i}`, u.name, `${CLS[u.cls].n} · Lv ${u.lv} · ${u.exp || 0}/100 EXP`]);
  fitReset(campEl);
  campEl.querySelector(".tv-box").innerHTML = box(trainText, trainOpts);
  campEl.hidden = false;
  fitScene(campEl); /* sized for the train picks (the bigger box) from the start */
  await ask("The fire crackles and the tents are up. A quiet night.", [["rest", "Rest", "Everyone heals fully"]]);
  run.roster.forEach((u) => (u.hp = u.maxhp));
  sfx("heal");
  campEl.querySelectorAll(".mu").forEach((b) => (b.disabled = false));
  const m = await ask(trainText, trainOpts);
  campEl.hidden = true;
  campEl.onclick = null;
  if (R("kettle")) {
    await expAll(run.roster, 10);
    toast("Camp Kettle: everyone gains 10 EXP");
  }
  await expAll([run.roster[+m.slice(1)]], train);
}
async function mapStep() {
  run.phase = "map";
  saveGame();
  regionSound(actBiome().id);
  const pos = await mapScreen(),
    N = run.map.rows[pos.r][pos.i];
  run.pos = pos;
  (run.path = run.path || []).push(pos);
  run.n = pos.r + 1;
  run.kind = N.t;
  run.def = nodeDef(pos.r, pos.i);
  if (N.t === "recruit") {
    await recruitNode();
    return mapStep();
  }
  if (N.t === "rest") {
    await restNode();
    return mapStep();
  }
  if (N.t === "treasure") {
    await treasureNode();
    return mapStep();
  }
  if (N.t === "event") {
    await eventNode();
    return mapStep();
  }
  if (N.t === "tavern") {
    await tavernNode();
    return mapStep();
  }
  if (N.t === "armoury") {
    await armouryNode();
    return mapStep();
  }
  mapEl.hidden = true;
  run.phase = "battle";
  await beginBattle();
}

/* PNG art (art/<key>.png, see art() in 03-art.js) */
function mapIconArt() {
  return art("ui/map");
}
function coinArt() {
  return art("ui/coin");
}
function swordsArt() {
  return art("nodes/battle");
}
function eliteArt() {
  return art("nodes/elite");
}
function campArt() {
  return art("nodes/rest");
}
function chestArt() {
  return art("nodes/treasure");
}
function eventArt() {
  return art("nodes/event");
}
