/* Art: PNG paths for every fixed picture (art(), sprites, portraits, icons, tiles), plus the Px canvas helper and palette
   that the few things still drawn live (event scenes, slash trails, unlock icons) use */
/* ================= ART ================= */
/* shared palette: OUT = sprite outline, SKIN/SKIN2 = default skin and its shadow, METAL/METAL2 = steel and its shadow, BROWN/BROWN2 = wood/leather,
   GOLD, CREAM, JADE, RED, INK = near-black for eyes and details */
const OUT='#1a1420',SKIN='#f3cfa6',SKIN2='#d6a07a',METAL='#c3cad6',METAL2='#7f889b',BROWN='#7a5230',BROWN2='#4f331d',GOLD='#e2b553',CREAM='#efe6cf',JADE='#5fc2a0',RED='#c8322e',INK='#2a2230';
/* TEAMC: team colours. p = player (blue), e = enemy (purple), g = guest/ally (green); a = main, A = shadow, s = trim */
const TEAMC={p:{a:'#3a7cc0',A:'#22507f',s:'#ece6d4'},e:{a:'#4a3d66',A:'#2a2140',s:'#1c1826'},g:{a:'#3f8f5a',A:'#25603a',s:'#e6efd8'}};
/* ELC: glow colour per magic element */
const ELC={dark:'#9a6ad8',nature:'#7fd36a',light:'#fff2b0',fire:'#ff8a3c',water:'#4fb2ff',ice:'#bfefff',wind:'#7fe0a8',earth:'#c9a060',lightning:'#ffe14a',illusion:'#c58aff',spirit:'#bff5e0',crystal:'#ff5a6a'};
function shade(h,f){const n=parseInt(h.slice(1),16);const c=[n>>16,(n>>8)&255,n&255].map(v=>clamp(Math.round(v*f),0,255));return'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')}
let pxHook=null,pxScale=1,pxMini=false;
function Px(w,h){const g=new Array(w*h).fill(null);const P={w,h,g,
  set(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<w&&y<h)g[y*w+x]=c},
  rect(x,y,ww,hh,c){for(let j=0;j<hh;j++)for(let i=0;i<ww;i++)P.set(x+i,y+j,c)},
  ell(cx,cy,rx,ry,c,f){for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx);x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1&&(!f||f(x,y)))P.set(x,y,c)}},
  ring(cx,cy,r,c){for(let a=0;a<64;a++)P.set(cx+r*Math.cos(a/64*6.283),cy+r*Math.sin(a/64*6.283),c)},
  line(x0,y0,x1,y1,c,t=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let a=0;a<t;a++)for(let b=0;b<t;b++)P.set(Math.round(x)+a,Math.round(y)+b,c)}},
  poly(pts,c){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;pts.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});
    for(let y=Math.floor(y0);y<=Math.ceil(y1);y++)for(let x=Math.floor(x0);x<=Math.ceil(x1);x++){const px=x+.5,py=y+.5;let ins=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[xi,yi]=pts[i],[xj,yj]=pts[j];if(((yi>py)!==(yj>py))&&(px<(xj-xi)*(py-yi)/(yj-yi)+xi))ins=!ins}if(ins)P.set(x,y,c)}},
  outline(c){const o=g.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(o[y*w+x])continue;for(const[dx,dy]of DIRS){const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<w&&ny<h&&o[ny*w+nx]&&o[ny*w+nx]!==c){g[y*w+x]=c;break}}}},
  url(){if(pxMini&&w===32&&h===32){pxMini=false;const o=g.slice();g.fill(null);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const sx=Math.floor(16+(x-16)/.7),sy=Math.floor(31-(31-y)/.7);if(sx>=0&&sx<32&&sy>=0&&sy<32&&o[sy*32+sx])g[y*32+x]=o[sy*32+sx]}}if(pxHook&&w===32&&h===32){const f=pxHook;pxHook=null;f(P)}const k=w===32&&h===32?pxScale:1;pxScale=1;const cv=document.createElement('canvas');cv.width=w*k;cv.height=h*k;const cx=cv.getContext('2d');for(let i=0;i<g.length;i++)if(g[i]){cx.fillStyle=g[i];cx.fillRect((i%w)*k,((i/w)|0)*k,k,k)}return cv.toDataURL()}
};return P}
function wcol(w){const t=w&&w.tint;return{blade:t==='steel'?'#b3d0f0':t==='jade'?'#5fd3a0':t==='holy'?'#fff2c0':METAL,edge:t==='holy'?'#ffffff':'#f4f7fb',hilt:t==='killer'?RED:GOLD,el:w&&w.el?ELC[w.el]:ELC.spirit}}
const sprCache={};
/* ---- PNG art ----
   All fixed art loads from art/<key>.png (art/manifest.js lists the keys that have one). Nothing is drawn in code as a fallback. */
const ART_PNG=new Set(typeof ART_FILES!=='undefined'?ART_FILES:[]);
function art(key){return'art/'+key+'.png'}
/* monsters: art/monsters/<Class>.png (and <Class>-strike.png for the attack pose); bosses drawn big (2×2, 3×3) use art/bosses/<name>.png,
   keyed by class or body. Drawn facing right; enemies are flipped to face left in game. */
const BOSS_PNG={bear:'hollow-bear',gator:'krondis',Yeti:'yeti'};
/* Rhi draws boss art facing LEFT (the way enemies face), so everything in art/bosses/ is shown as drawn;
   monster art is still drawn facing right. Add a path to ART_LEFT if a non-boss piece is ever drawn facing left. */
const ART_LEFT=new Set([]);
/* bosses face left unless listed here (Rhi's Hollow Bear faces right) */
const BOSS_RIGHT=new Set(['hollow-bear']);
function artLeft(src){src=String(src);const o=sheetOf(src);if(o)return!!o.s.left;if(src.startsWith('art/bosses/'))return!BOSS_RIGHT.has(src.replace(/^art\/bosses\/|(-strike)?\.png$/g,''));return ART_LEFT.has(String(src).replace(/^art\/|(-strike)?\.png$/g,''))}
/* animated monsters: art/monsters/<Class>-sheet.png, n frames of fw x fh side by side, kept exactly as drawn.
   No slicing or waiting: the sheet is a CSS background on the sprite, positioned on one frame (cropped to x0..x0+w, centred
   on the body), and flipped by the artl class if drawn facing left (left:true). It loads like any other PNG, works opened
   straight from disk, and needs no plain <Class>.png: when a hand-drawn sheet arrives, delete the old PNGs and their manifest
   lines. Frame 0 is idle; an attack plays windup -> swing (the hit) -> follow (any left out stay on the idle frame).
   abil: {abilityId: [frames]} plays those frames when the monster uses that ability. st: {status: frame} shows that frame for
   every pose while the unit has the status (the turtle stays in her spiked shell after Hunker Down).
   cx: the body's centre x in the idle frame, so portraits and the boss node centre on the body rather than the whole frame.
   cxMap: also centre the body on its tiles on the map (the Colossus; he never turns, so one offset fits).
   Portraits and the node icon show the sheet as drawn (not flipped).
   roar: the frame shown while the boss roars after Begin (battleIntro).
   idle: the idle frame when it isn't the first; idle2: a second idle frame it swaps to and fro with (the crystals' bob); swingFar: the attack frame for a target 2+ tiles away; spawn: frames played when it appears (a summon).
   land: {ability: frames} played after a tile move ability (the Sand Worm surfacing); its abil frames then stay on the last one while it moves.
   introSlam: [raised, slam] frames: after Begin the boss slams the floor instead (a shake and a thud).
   mouth: [x, y] of the mouth in the swing frame: spit attacks (acid / poison) leave from there.
   smear: 'sword' / 'axe': its attacks show that weapon's smear on the target (a golem with a sword skips the golem slam).
   fireball: [x, y] of the mouth in the swing frame (frame pixels, as drawn): its spell attacks spit art/fx/fireball.png from there.
   Shown 48px tall per tile of size (bosses 96px), the width follows. */
const MON_SHEET={HellHound:{n:6,fw:120,fh:64,x0:20,w:100,disp:64,left:true,windup:[1,2],swing:3,follow:[4,5]},
  Wolf:{n:5,fw:100,fh:64,x0:0,w:100,disp:64,left:true,windup:[1,2],swing:3,follow:[4]},
  FrostWolf:{n:4,fw:100,fh:64,x0:0,w:92,disp:64,left:true,abil:{howl:[1,2,3]}},
  BlightedTreant:{n:3,fw:74,fh:64,x0:0,w:74,disp:64,left:true,windup:[1],swing:2,follow:[1]},/* Rhi's treant: idle, claw raised, the swipe */
  IceGolem:{n:6,fw:74,fh:74,x0:0,w:74,disp:74,left:true,swing:1,abil:{iceBurst:[3,4,5]}},/* Rhi's Ice Golem: idle, slam (its attack), idle, then Ice Burst: breaks apart, explodes into spikes, pulls back together */
  SandWorm:{n:11,fw:64,fh:64,x0:0,w:64,disp:64,left:true,windup:[1],swing:2,follow:[3],abil:{burrow:[4,5,6,7,8,9]},land:{burrow:[10]}},/* Rhi's Sand Worm: idle, bite, then Burrow: curls, rises, dives into the sand, a mound; land: bursts out at the new tile */
  SpiritFrog:{n:8,fw:64,fh:64,x0:0,w:64,disp:64,idle:3,windup:[3],swing:6,follow:[7],spawn:[0,1,2],abil:{acidPool:[3,4,5],acidSpit:[3,4,5]}},/* Rhi's frog: 3 frames through the summon portal, idle, acid spit (Acid Pool), idle, tongue lash (its attack, 1–2 tiles), idle */
  FrostWorm:{n:10,fw:64,fh:64,x0:0,w:64,disp:64,left:true,windup:[1],swing:2,follow:[3],abil:{burrow:[4,5,6,7,8]},land:{burrow:[9]}},/* Rhi's Frost Worm: idle, rears back, bites; Burrow: curls, rises, dives into the snow, a mound; bursts out */
  CrystalRed:{n:3,fw:64,fh:64,x0:0,w:64,disp:80,idle2:1},CrystalBlue:{n:3,fw:64,fh:64,x0:0,w:64,disp:80,idle2:1},CrystalOrange:{n:3,fw:64,fh:64,x0:0,w:64,disp:80,idle2:1},
  CrystalGold:{n:3,fw:64,fh:64,x0:0,w:64,disp:80,idle2:1},CrystalPurple:{n:3,fw:64,fh:64,x0:0,w:64,disp:80,idle2:1},CrystalTeal:{n:3,fw:64,fh:64,x0:0,w:64,disp:80,idle2:1},/* Rhi's Blight Crystals (one per boss colour): frames 0 and 1 bob up and down (idle2) */
  MudMonster:{n:6,fw:64,fh:64,x0:0,w:64,disp:64,left:true,windup:[1],swing:3,follow:[4],abil:{gunkShot:[1,3,4]}},/* Rhi's Swamp Ooze: idle, arm curls up, slaps down spattering mud (Gunk Shot flings a lump of it), drips */
  CaveBat:{n:5,fw:74,fh:64,x0:0,w:74,disp:64,left:true,windup:[2],swing:3,follow:[4],abil:{screech:[2,2,4]}},/* Rhi's cave bat: perched (2), wings up, swoop, wings up */
  BoulderGolem:{n:6,fw:74,fh:64,x0:0,w:74,disp:64,left:true,windup:[3],swing:4,follow:[5],abil:{eruption:[1,2,2]}},/* Rhi's Magma Golem: idle, fist raised, slams the ground (Eruption), fist drawn back, punch (its attack and Molten Fist), idle */
  MagmaSprite:{n:3,fw:64,fh:64,x0:0,w:64,disp:64,windup:[1],swing:2},/* Rhi's Magma Sprite: a lava orb hovering low, then rising in a column of flame to attack (its attack, Fireball and Flicker) */
  GemSentinel:{n:6,fw:80,fh:64,x0:0,w:80,disp:64,windup:[3],swing:4,follow:[5],abil:{gemGuard:[1,1,1],shieldCharge:[1,1,1]}},/* Rhi's Gem Sentinel: idle, wings folded, idle, wing raised, wing slash, idle */
  AmethystGolem:{n:9,fw:74,fh:64,x0:0,w:74,disp:64,left:true,smear:'sword',windup:[1,2],swing:3,follow:[4,5],abil:{shieldBash:[6,6,7]}},/* Rhi's Amethyst Golem: idle, sword raised, sword high, slash, follow-through, recover, shield up, shield bash, idle. smear: a sword sweep on the hit instead of the golem slam */
  BlightedStag:{n:2,fw:64,fh:64,x0:0,w:64,disp:64,left:true,swing:1,abil:{charge:[1,1,1]}},/* the Blighted Stag: standing, head down for the charge */
  BogLurker:{n:2,fw:74,fh:64,x0:0,w:74,disp:64,left:true,swing:1},/* Rhi's Blighted Croc: idle, then lunging with its jaws open */
  Lamia:{n:4,fw:64,fh:64,x0:0,w:64,disp:64,left:true,swing:2,mouth:[16,15],abil:{stoneGaze:[1,1,1],constrict:[3,3,3]}},/* idle, red-eyed gaze, spit, coiled */
  PyriteColossus:{n:6,fw:150,fh:150,x0:0,w:150,cx:92,cxMap:1,left:true,windup:[1],swing:2,follow:[5],abil:{stalagmite:[3,4,5]},introSlam:[3,4]},/* idle, wind-up, punch, arms raised, slam, recover */
  /* Rhi's Crystal Heart: idle, then smash (it bursts apart when a health bar breaks) */
  CrystalHeart:{n:2,fw:166,fh:166,x0:0,w:166,swing:0,smash:1},
  /* Rhi's desert beasts: idle frames, then the armadillo's roll / the scorpion's tail strike */
  Armadillo:{n:10,fw:74,fh:64,x0:0,w:74,left:true,windup:[5,8],swing:6,follow:[7,9],abil:{roll:[5,8,6,7,9],curlUp:[5,5]}},/* curls, jumps (8), then spins (6, 7) and lands */
  Scorpion:{n:6,fw:64,fh:64,x0:7,w:57,left:true,windup:[1,2],swing:4,follow:[5],abil:{venomSting:[1,2,4,5]}},
  AmethystTurtle:{n:4,fw:128,fh:128,x0:0,w:128,left:true,swing:1,abil:{hunkerDown:[2,3]},st:{shell:3}},
  MagmaDragon:{n:3,fw:175,fh:168,x0:0,w:175,cx:68,left:true,windup:[1],swing:2,roar:1,fireball:[8,42],abil:{searingBreath:[1,2,2]}}};/* frames: idle, roar (mouth open), rearing */
const BLANK='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
/* sprite()/portrait() hand back 'sheet:<Class>:<frame>' for these; sheetOf reads it back */
const sheetOf=src=>{const m=/^sheet:(\w+):(\d+)$/.exec(src||'');return m&&MON_SHEET[m[1]]?{cls:m[1],i:+m[2],s:MON_SHEET[m[1]]}:null};
/* background properties for frame src drawn h px tall, centred in a box bw px wide (bw omitted: the frame's own width) */
function sheetBg(src,h,bw){const o=sheetOf(src),s=o.s,k=h/s.fh,w=s.w*k,dx=bw==null?0:s.cx!=null?bw/2-(s.cx-s.x0)*k:(bw-w)/2;
  return{'background-image':`url(art/monsters/${o.cls}-sheet.png)`,'background-repeat':'no-repeat','background-size':`${s.n*s.fw*k}px ${h}px`,'background-position':`${(-(o.i*s.fw+s.x0)*k+dx).toFixed(2)}px 0`}}
const SHEET_PROPS=['background-image','background-repeat','background-size','background-position'];
/* put src on a map sprite img: a sheet frame (sized 48px tall, centred on the tile) or, for anything else, clear that styling.
   Returns true if it was a sheet frame (the caller then leaves img.src alone) */
/* disp (MON_SHEET): show this many px tall on the map instead of 48 (the wolves and hounds at 64, like the cast) */
function sheetFit(img,src,sz){const o=sheetOf(src),H=o&&o.s.disp&&(sz||1)===1?o.s.disp:48*(sz||1);
  if(o){if(img.getAttribute('src')!==BLANK)img.src=BLANK;img.dataset.s=src;const w=o.s.w*H/o.s.fh,bg=sheetBg(src,H);for(const k in bg)img.style.setProperty(k,bg[k]);
    img.style.setProperty('width',w+'px','important');img.style.setProperty('height',H+'px','important');{const B=48*(sz||1),s=o.s;img.style.marginLeft=(s.cxMap&&s.cx!=null?B/2-(s.left?s.w-(s.cx-s.x0):s.cx-s.x0)*H/s.fh:(B-w)/2)+'px';img.style.marginTop=(B-H)+'px'}/* centred on the unit's box, feet on its bottom edge (a 64px sheet stands like the 64px cast) */img.style.maxWidth='none';img.style.transformOrigin='50% 50%';img.classList.toggle('artl',!!o.s.left);return true}
  if(img.style.backgroundImage){SHEET_PROPS.forEach(k=>img.style.removeProperty(k));img.style.removeProperty('width');img.style.removeProperty('height');img.style.marginLeft='';img.style.marginTop='';img.style.maxWidth=''}return false}
/* an <img>'s attributes for a portrait box h px square: a plain src, or a blank src with the sheet frame as its background */
function picAttrs(src,h){if(!sheetOf(src))return`src="${src}"`;const o=sheetOf(src),s=o.s,
    /* a frame wider than tall (the wolves, the hound) shrinks to fit the box's width, sitting low in it; sheets with cx centre on the body instead */
    fh=s.cx==null&&s.w>s.fh?h*s.fh/s.w:h,bg=sheetBg(src,fh,h);if(fh<h)bg['background-position']=bg['background-position'].replace(/ 0$/,` ${((h-fh)*.7).toFixed(1)}px`);
  return`src="${BLANK}" style="${Object.entries(bg).map(([k,v])=>k+':'+v).join(';')}"`}
/* units that aren't monsters keep their art in art/npcs/ (the Defence fights' villager) */
const NPC_PNG={Villager:'Villager'};
function monPng(cls,pose,sz){const b=sz>=2&&(BOSS_PNG[cls]||BOSS_PNG[CLS[cls].body]),k=b?'bosses/'+b:NPC_PNG[cls]?'npcs/'+NPC_PNG[cls]:'monsters/'+cls;
  if(!b&&MON_SHEET[cls])return`sheet:${cls}:${pose==='strike'?MON_SHEET[cls].swing:MON_SHEET[cls].idle??0}`;
  return'art/'+k+(pose==='strike'&&ART_PNG.has(k+'-strike')?'-strike':'')+'.png'}
function mapWk(u){const i=u.items.findIndex(it=>WTYPES.includes(IT[it.k].t)||IT[it.k].t==='spirit');return i>=0?u.items[i].k:null}
/* a sheet frame for unit u: its status frame (MON_SHEET st) if it has one of those statuses, else frame f */
function sheetFrame(u,f){const s=MON_SHEET[u.cls],st=s&&s.st;if(st)for(const k in st)if(hasSt(u,k))return st[k];if(f===0&&s&&s.idle2!=null&&IDLE_T%2)return s.idle2;return f===0&&s&&s.idle!=null?s.idle:f}
/* idle animation: units with a second idle frame swap between the two every IDLE_MS (MON_SHEET idle2, or CAST_IDLE2 for the cast:
   the pose PNG to show as the second frame, from the same class art as the idle being shown: a Pyrolord still drawn as the Pyromancer
   uses the Pyromancer's) */
let IDLE_T=0;const IDLE_MS=650,CAST_IDLE2={yvaine:'idle2',raptor:'idle2'};/* the cast's second idle frame shows only while that unit is selected */
const idle2Cast=u=>{const p=u.cast&&u.team==='p'&&typeof sel!=='undefined'&&sel===u.id&&CAST_IDLE2[u.cast]&&castPng(u,'idle'),q=p&&p.replace(/-idle\.png$/,'-'+CAST_IDLE2[u.cast]+'.png');return q&&q!==p&&ART_PNG.has(q.slice(4,-4))?q:null};
const hasIdle2=u=>u.cast?!!(u.team==='p'&&CAST_IDLE2[u.cast]):!!(MON_SHEET[u.cls]&&MON_SHEET[u.cls].idle2!=null);
const BLANK_PNG='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function sprite(u,pose){if(u.wall)return BLANK_PNG;/* a Cracked Wall is the tile itself; the unit only carries its HP bar */if(!u.cast&&MON_SHEET[u.cls])return`sheet:${u.cls}:${sheetFrame(u,pose==='strike'?MON_SHEET[u.cls].swing??0:0)}`;return u.cast?(pose!=='strike'&&IDLE_T%2&&idle2Cast(u)||castPng(u,pose==='strike'?'swing':'idle')):monPng(u.cls,pose,u.sz)}
/* cast members use their idle PNG (hand-drawn, like Vaar, or exported from the rig) so portraits match the map sprite */
function portrait(u){if(u.wall)return u.cls==='GreatTree'?'art/props/fm-willow.png':u.cls==='Vase'?'art/props/vase.png':u.cls==='AmethystCrystal'?'art/props/crystal-purple.png':u.cls==='WardCrystal'?'art/props/crystal-red.png':u.cls==='Barricade'?'art/props/barricade-2.png':u.cls==='KeepCrystal'?'art/props/crystal-blue.png':art('tiles/wall-cracked');if(u.pic&&PICS[u.pic])return PICS[u.pic];return u.cast?castPng(u,'idle'):monPng(u.cls,'idle',u.sz)}
const icon=k=>iconArt(k);

/* ==================================================================
   BASE TERRAIN TILES (16px)
   ================================================================== */
const OVER_T=['forest','hill'];/* Crag (cliff) is a rock prop now (KIND_ROCKS), its tile art removed */
const texStyle=document.createElement('style');
texStyle.textContent=`.t-plain{background:url(${tileArt('plain')}) 0 0/100% 100%}`;/* Dead Wood (forest) stands on the ground around it, its trees from KIND_ROCKS *//* Rubble (hill) draws as Stone Bridge, so no hill art */
/* features drawn over the region's own ground (see buildBoard) */
texStyle.textContent+=OVER_T.filter(k=>k!=='hill'&&k!=='forest').map(k=>`.tile.ov-${k}::before{inset:0;background:url(${tileArt(k,0,true)}) 0 0/100% 100%}`).join('');

document.body.appendChild(texStyle);

/* PNG art (art/<key>.png, see art() in 03-art.js) */
/* items that share another item's icon (the stronger sigils use their element's book; new items borrow one until they get their own) */
const ICON_AS={flameSigil:'fireSigil',blizzardSigil:'frostSigil',tenebrousSeal:'umbralSigil',holySeal:'dawnSigil',regenStaff:'mendingStaff',rapidBow:'shortBow',horseBow:'longbow'};
function iconArt(k){k=String(k).split('~')[0];return art('icons/'+(ICON_AS[k]||(typeof IT!=='undefined'&&IT[k]&&IT[k].key)||k))}/* an item asked for by its own name uses its icon key (Mud Slap: slam) */
function tagArt(t){return art('tags/'+t)}
/* bare=true: only the feature (no grass), so it can sit on any region's ground */
function tileArt(kind,used,bare){return art('tiles/'+kind+(used?'-used':'')+(bare?'-bare':''))}
