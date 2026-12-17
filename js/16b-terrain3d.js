/* 3D terrain: standing props (trees, rocks, gems...) and height maps for every region */

/* ---- standing props ----
   tile kind -> size of its upright sprite (× a tile). The feature stands on the tile's ground like a unit does,
   instead of being painted flat onto the diamond. Solid ones (boulders, rocks, spires) no longer raise a block. */
const PROPS={forest:1.3,hill:1,cliff:1.1,boulder:1.15,
  mangrove:1.25,curse:1.15,sandstone:1,agate:1,emerald:1,ruby:1,sapphire:1,
  'bgem-g':1,'bgem-r':1,'bgem-b':1,'bgem-v':1,'bgem-o':1,'bgem-y':1,spire:1.45,cactus:1.35,greattree:2.6,vase:1,amcrystal:1,wardcrystal:1,lever:1,leverdown:1,barricade:1.15};
/* the feature alone (transparent round it), and the ground under it */
function propArt(k,used){if(OVER_T.includes(k))return tileArt(k,used,true);if(k==='boulder')return boulderArt();
  return art('tiles/'+k+'-bare')}
function propGroundArt(k){return art('tiles/'+k+'-ground')}
/* the ground class: the shared features (trees, boulders...) sit on the map's usual ground, region features on their own */
const propGround=(k,gk)=>k==='cactus'?'t-sand'/* cacti always stand on sand */:OVER_T.includes(k)||['boulder','curse','greattree','vase','amcrystal','wardcrystal','lever','leverdown','barricade','bgem-g','bgem-r','bgem-b','bgem-v','bgem-o','bgem-y','emerald','sapphire','cliff'].includes(k)?'t-'+gk:'t-g-'+k;
texStyle.textContent+=Object.keys(PROPS).filter(k=>!OVER_T.includes(k)&&!['boulder','cactus','greattree','barricade','bgem-g','bgem-r','bgem-b','bgem-v','bgem-o','bgem-y','emerald','sapphire','cliff'].includes(k)).map(k=>`.t-g-${k}{background:url(${propGroundArt(k)}) 0 0/100% 100%}`).join('');
/* stand a prop on tile x,y (called by buildBoard). Its base sits a little below the tile's centre */
/* other regions' boulders: CraftPix rocks (art/props/<name>.png, padded square, scale × the boulder's size). Regions not listed keep the plain boulder */
const REGION_ROCKS={/* desert: sand-rock removed (Dec 2026), plain boulders there */snow:[['ice-block',.9],['snow-peaks',1.1]],forest:[['moss-rock',1.1]],swamp:[['moss-rock',1.1]],mountain:[['red-spire',1.1]],/* the Volcanic Isle: red spires */heart:[['red-spire',1.1]],/* the Gem Caverns: the same stalagmites */cavern:[['red-spire',1.1]]};
/* tile kinds drawn with CraftPix rocks in every region: the desert's Sandstone Rocks (k) are six upright brown rocks (from the isometric tile sheet), mirrored on every other tile
   (the pale stone piles were drawn from above, so they looked like they were lying flat) */
/* ROCK_W: widest a single rock prop is drawn, in px (a tile is 68 wide) */
const ROCK_W=54;
/* the Barricade tile (Z): rubberduck's stake barricades, picked by tile (or chosen in the map editor) */
/* the Crag tile (R, cliff): a big jagged rock, the volcano's stalagmites */
/* volcano Rubble (m on the Volcanic Isle): the dark magma rubble rock */
const KIND_ROCKS={magmarubble:[['magma-rubble',1]],cliff:[['red-spire',1.1]],barricade:[['barricade-1',1],['barricade-2',1],['barricade-3',1],['barricade-4',1]],sandstone:[['desert-rock-1',1.2],['desert-rock-2',1.2],['desert-rock-3',1.2],['desert-rock-4',1.2],['desert-rock-5',1.2],['desert-rock-6',1.2]],
  /* Amberwood: Dead Wood (f) is Forgotten Memories' trees, picked by tile; the big willow only where
     picked in the map editor's Items tool (third value 1: never the by-tile pick), spreading over its neighbours.
     The Cursed Thicket (y) uses the same trees for now (its bush and mushroom trees were removed) */
  forest:[['fm-tree-orange',1.2],['fm-tree-teal',1.2],['fm-tree-birch',1.25],['fm-tree-pine',1.35],['fm-willow',1.9,1]],
  curse:[['fm-tree-teal',1.2],['fm-tree-pine',1.35],['fm-tree-orange',1.2]],
  /* the desert's Cactus (C): tall, branching and small (the art's own sizes), picked by tile */
  cactus:[['cactus-2',1],['cactus-3',1]]/* cactus-1 removed (Dec 2026; maps' picks renumbered) */,
  /* the Great Tree: Forgotten Memories' big willow, about two tiles across (felled, it leaves great-tree-stump) */
  greattree:[['fm-willow',.85]],
  /* a breakable vase (V): a Vase object with 1 HP; broken, it leaves vase-shards (an Items decoration) */
  vase:[['vase',.65]],
  amcrystal:[['crystal-purple',1]],
  lever:[['dungeon-lever',.8]],leverdown:[['dungeon-lever',.8]],
  wardcrystal:[['crystal-red',1]],
  /* the swamp's Mangrove Roots: rooted swamp trees */
  mangrove:[['swamp-tree-1',1.25],['swamp-tree-2',1.25],['swamp-tree-3',1.3],['swamp-tree-4',1.3]]};
/* items placed by the map (MAPS.<id>.d, painted with the map editor's Items tool), one character a tile ('0' none, then ITEM_CODES):
   on a feature tile (boulder, tree, cactus...) the nth art from its list (KIND_ROCKS / REGION_ROCKS; none set: picked by tile);
   on any other tile the nth DECOR_ITEMS, which is only decoration. [art, size × a tile, lies flat] */
const ITEM_CODES='123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&*+-:;<=>?@^_~';/* past Z, symbols (never a quote, backslash or ']') */
const DECOR_ITEMS=[['bone-skull',1.8,1]/* the horned skull: big, about 2×2 */,['bone-jaw',.5,1],['reeds-1',.55,0],['reeds-2',.65,0],['reeds-3',.65,0],['lilypad-1',.4,1],['lilypad-2',.4,1],['great-tree-stump',1,0],['cactus-barrel',0.64,0],['cactus-pink',0.95,0],['egypt-sphinx-small',1.18,0,'block'],['egypt-sphinx',1.3,0,'block'],['desert-cart',1.59,0,'block'],['egypt-ankh',1.03,0,'block'],['egypt-tablet',1.13,0],['egypt-crook-flail',1.13,0],['egypt-lotus-pillar',1.56,0,'cover'],['egypt-throne',1.2,0,'block'],['egypt-sun-disc',1.13,0],['papyrus',1.37,0],['egypt-brazier',0.81,0],['chest-wood',1.2,0,'chest'],['chest-metal',1.2,0,'chest'],['chest-gold',1.2,0,'chest'],['chest-white',1.2,0,'chest'],['vase-shards',.5,1],
  /* sdavgha's Dungeon, Castle & Mine props */
  ['dungeon-lever',.7],['dungeon-pillar-broken',1,0,'block'],['cave-mushrooms-blue',.65],['ice-barrel',.8,0,'block'],['brazier-blue',.8],['dragon-skull',2,0,'block'],
  /* Tom's crystals, to place anywhere */
  ['crystal-blue',1],['crystal-red',1],['crystal-teal',1],['crystal-purple',1],['crystal-orange',1],['crystal-yellow',1],
  ['crystal-purple',.4,0,'shard']/* what's left of a broken Amethyst Crystal */,
  /* rubberduck's CC0 camp props: stake barricades and log piles, both in the way */
  ['barricade-1',1.15,0,'block'],['barricade-2',1.15,0,'block'],['barricade-3',1.15,0,'block'],['barricade-4',1.15,0,'block'],
  ['logs-1',.95,0,'block'],['logs-2',.95,0,'block'],['logs-3',.95,0,'block'],['logs-4',.95,0,'block'],
  /* rubberduck's CC0 medieval props: a well and market stalls (about 2 tiles wide) */
  ['well',1.4,0,'block'],['stall-1',2.3,0,'block',[2,2]],
  /* Sevarihk's Dead Swamp (CC BY 4.0): a sagging rope bridge, painted along a line of tiles ('span': stretched from one end of the line to the other,
     no effect on movement, so paint it over Bridge tiles), and a mossy dead tree (in the way) */
  ['rope-bridge',1,1,'span'],['swamp-tree',2.6,0,'block'],
  /* footprints: a fifth entry [w,h] makes the piece cover w×h tiles from the one it's painted on (that tile is its back corner, the lowest x and y);
     a 'block' piece then blocks all of them. [1,2] draws the art mirrored, so the same piece can face the other way (the 1×1 cart stays as it was: Woodland uses it) */
  ['desert-cart',1.9,0,'block',[2,1]],['desert-cart',1.9,0,'block',[1,2]],
  /* rubberduck's isometric props and tents (CC0): a tent (2×2, in the way), fire pits and cooking tripods (in the way) */
  ['tent-1',2.4,0,'block',[2,2]],
  ['firepit-1',1.05,0,'block'],['firepit-2',1.05,0,'block'],['tripod-1',1.25,0,'block'],['tripod-2',1.25,0,'block']];
function itemAt(x,y){const D=BATTLE&&BATTLE.d,c=D&&D[y]&&D[y][x];return c?ITEM_CODES.indexOf(c)+1:0}
/* decorations marked 'block' (the sphinxes, ankh, throne, cart) stand in the way like the Great Tree: no unit moves onto them or starts there.
   D = a map's item rows, M = its terrain rows (a feature tile's item is its art, not a decoration) */
/* the decoration standing on (x,y): its own, or a bigger piece's painted up to two tiles behind it whose footprint reaches here */
function decorOn(M,D,x,y){for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++){const X=x-dx,Y=y-dy,c=D&&D[Y]&&D[Y][X];if(!c||c==='0')continue;
  const t=TER[M[Y][X]];if(!t||PROPS[t.k]!==undefined)continue;const it=DECOR_ITEMS[ITEM_CODES.indexOf(c)],f=it&&it[4]||[1,1];if(it&&dx<f[0]&&dy<f[1])return it}return null}
function decorFlagIn(M,D,x,y){const it=decorOn(M,D,x,y);return(it&&it[3])||''}
function decorBlocksIn(M,D,x,y){return decorFlagIn(M,D,x,y)==='block'}
/* decorations marked 'cover' (the lotus pillar) give the tile the usual terrain Avoid (+10), like a tree would */
const decorCover=(x,y)=>!!(typeof BATTLE!=='undefined'&&BATTLE&&decorFlagIn(MAP,BATTLE.d,x,y)==='cover');
const decorBlocks=(x,y)=>!!(BATTLE&&decorBlocksIn(MAP,BATTLE.d,x,y));
function placeDecor(x,y){const it=DECOR_ITEMS[itemAt(x,y)-1];if(!it||ter(x,y).k==='lava')return;/* under the magma, out of sight */
  if(it[3]==='span')return placeSpan(x,y);if(it[4])return placeBig(x,y,it);placeArt(x,y,it[3]==='chest'?chestProp(it,chestOpened(x,y)):it[0],it[1],it[2])}
/* a piece covering w×h tiles: centred on its footprint and drawn in front of all of it */
function placeBig(x,y,[n,sz,,,f]){if(!ART_PNG.has('props/'+n))return;const[w,h]=f,a=scrC(x,y),b=scrC(x+w-1,y+h-1),W=Math.round(T*sz),im=document.createElement('img');
  im.className='prop';im.alt='';im.dataset.k=key(x,y);im.dataset.p='decor';im.src='art/props/'+n+'.png';
  Object.assign(im.style,{left:(a.x+b.x)/2-W/2+'px',top:(a.y+b.y)/2+6-W+'px',width:W+'px',height:W+'px',zIndex:(x+w-1+y+h-1)*4+2,transform:h>w?'scaleX(-1)':''});boardEl.appendChild(im)}
/* a bridge painted along a line of tiles: drawn once, from the line's first tile, as one piece of art stretched end to end and laid flat on the
   ground along the line, reaching SPAN_EXT of a tile onto the land at each end. Each tile shows its own slice, so it sits in that tile's draw order */
const SPAN_EXT=.35;
function placeSpan(x,y){const n=itemAt(x,y),it=DECOR_ITEMS[n-1],on=(a,b)=>itemAt(a,b)===n,open=(a,b)=>MAP[b]&&MAP[b][a]&&ter(a,b).c<99;
  const[dx,dy]=on(x+1,y)||on(x-1,y)?[1,0]:on(x,y+1)||on(x,y-1)?[0,1]:open(x-1,y)&&open(x+1,y)?[1,0]:[0,1];
  if(on(x-dx,y-dy)||!ART_PNG.has('props/'+it[0]))return;let L=1;while(on(x+dx*L,y+dy*L))L++;const E=SPAN_EXT,len=L+2*E;
  for(let i=-1;i<=L;i++){const X=x+dx*i,Y=y+dy*i;if(!MAP[Y]||!MAP[Y][X]||ter(X,Y).v)continue;const s0=Math.max(0,i+E),s1=Math.min(len,i+1+E);if(s1<=s0)continue;
    const p=tileTop(X,Y,vhOf(X,Y)),d=document.createElement('div');d.className='span';d.dataset.k=key(X,Y);
    Object.assign(d.style,{left:p.x+'px',top:p.y+'px',width:(s1-s0)*T+'px',height:T+'px',zIndex:(X+Y)*4+2,backgroundImage:`url(art/props/${it[0]}.png)`,
      backgroundSize:`${len*T}px ${T}px`,backgroundPosition:`${-s0*T}px 0`,
      /* the tiles' own turn (x along the line); a line down the y axis swaps the two */
      transform:(dx?`matrix(${TW/2/T},${TH/2/T},${-TW/2/T},${TH/2/T},0,0)`:`matrix(${-TW/2/T},${TH/2/T},${TW/2/T},${TH/2/T},0,0)`)+` translate(${(s0-i-E)*T}px,0)`});boardEl.appendChild(d)}}
/* chests (Admurin's snowy chests, placed with the map editor's Items tool): a side objective. A unit of yours that ends its move on one
   opens it: 15 gold and an item, added to the spoils */
const CHEST_LOOT=['salve','salve','salve','claymore','steelHatchet','steelSpear','yewGreatbow','javelin','throwingAxe','throwingKnives','leatherArmour','wardingCloak','travellersBoots'];
/* chests have the snow brushed off (art/props/chest-*.png) except in the Frostveil Reaches, which keep Admurin's snowy ones (chest-*-snow) */
const chestProp=(it,open)=>it[0]+(BATTLE&&BATTLE.biome==='snow'&&ART_PNG.has('props/'+it[0]+'-snow')?'-snow':'')+(open?'-open':'');
const chestOpened=(x,y)=>!!(state&&state.chests&&state.chests.includes(key(x,y)));
function openChest(u){const it=DECOR_ITEMS[itemAt(u.x,u.y)-1];if(u.team!=='p'||!it||it[3]!=='chest'||chestOpened(u.x,u.y))return;
  (state.chests=state.chests||[]).push(key(u.x,u.y));
  const im0=[...boardEl.querySelectorAll('img.prop[data-p="decor"]')].find(e=>e.dataset.k===key(u.x,u.y));if(im0)im0.src='art/props/'+chestProp(it,1)+'.png';
  /* the Volcano Edge's chest holds a relic */
  if(BATTLE.chest&&key(...BATTLE.chest)===key(u.x,u.y)){const ok=k=>k!=='anvil'/* no mid-battle forge pick */,r=pick(relicPool(['u']).filter(ok))||pick(relicPool(['c']).filter(ok));if(r){run.relics.push(r);sfx('item');notify('Chest opened',`${RELICS[r].n}: ${RELICS[r].d}`,relicArt(r))}return}
  /* relic chests (BATTLE.relicChests, e.g. The Breach's side room): a common relic and a salve */
  if(BATTLE.relicChests){const ok=k=>k!=='anvil',r=pick(relicPool(['c']).filter(ok));(state.loot=state.loot||[]).push('salve');if(r){run.relics.push(r);sfx('item');notify('Chest opened',`${RELICS[r].n}: ${RELICS[r].d} And a salve, added to the spoils.`,relicArt(r))}else{sfx('item');notify('Chest opened','A salve, added to the spoils.',icon('salve'))}return}
  const k=pick(CHEST_LOOT);(state.loot=state.loot||[]).push(k);state.gold=(state.gold||0)+15;
  const im=[...boardEl.querySelectorAll('img.prop[data-p="decor"]')].find(e=>e.dataset.k===key(u.x,u.y));if(im)im.src='art/props/'+chestProp(it,1)+'.png';
  sfx('item');notify('Chest opened',`${IT[k].n} and 15 gold, added to the spoils.`,icon(k))}
/* a flat piece (lily pad, bone) lies on the tile's centre; an upright one stands with its base just below it (ART_BASE: px lower, for squat art
   like the stump, whose trunk should sit on the tile's middle rather than its back edge) */
const ART_BASE={'great-tree-stump':15};
function placeArt(x,y,n,sz,flat){if(!ART_PNG.has('props/'+n))return;
  const im=document.createElement('img'),c=scrC(x,y),w=Math.round(T*sz);im.className='prop';im.alt='';im.dataset.k=key(x,y);im.dataset.p='decor';im.src='art/props/'+n+'.png';
  Object.assign(im.style,{left:c.x-w/2+(flat?((x*5+y*3)%7-3)*2:0)+'px',top:c.y+(flat?w/2:ART_BASE[n]||6)-w+'px',width:w+'px',height:w+'px',zIndex:(x+y)*4+2});boardEl.appendChild(im)}
/* two boulders side by side are drawn as one big rock across both tiles (REGION_BIG: the wide rock per region) */
const REGION_BIG={forest:'moss-rock',swamp:'moss-rock'};
let bigRocks=null,bigFor=null;
/* pairs adjacent boulders, scanning row by row: {anchor key: partner [x,y]}, and each partner key -> 'skip' */
function boulderPairs(){if(bigFor===MAP)return bigRocks;bigFor=MAP;bigRocks={};const isB=(x,y)=>MAP[y]&&TER[MAP[y][x]]&&TER[MAP[y][x]].k==='boulder'&&!itemAt(x,y);/* a boulder with its art chosen stands alone */
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){if(!isB(x,y)||bigRocks[key(x,y)])continue;
    for(const[px,py]of[[x+1,y],[x,y+1]])if(isB(px,py)&&!bigRocks[key(px,py)]&&hOf(px,py)===hOf(x,y)){bigRocks[key(x,y)]=[px,py];bigRocks[key(px,py)]='skip';break}}
  return bigRocks}
/* the gem tiles' crystals (Tom's art, art/props/crystal-*.png), replacing the old blocky ones */
const GEM_ART={sapphire:'crystal-blue',ruby:'crystal-red',emerald:'crystal-teal',agate:'crystal-teal','bgem-b':'crystal-blue','bgem-r':'crystal-red','bgem-g':'crystal-teal','bgem-v':'crystal-purple','bgem-o':'crystal-orange','bgem-y':'crystal-yellow'};
/* in the Gem Caverns, about one gem tile in three shows an orange or yellow crystal instead, for variety */
function gemArt(k,x,y){if(actBiome().id==='cavern'&&(x*7+y*13)%3===0)return(x+y)%2?'crystal-orange':'crystal-yellow';return GEM_ART[k]}
function placeProp(x,y,k){const im=document.createElement('img'),c=scrC(x,y);let w=Math.round(T*PROPS[k]),src=GEM_ART[k]?'art/props/'+gemArt(k,x,y)+'.png':propArt(k);
  if(k==='boulder'&&REGION_ROCKS[actBiome().id]||KIND_ROCKS[k]){const rs=KIND_ROCKS[k]||REGION_ROCKS[actBiome().id],rd=rs.filter(r=>!r[2]),[n,sc]=itemAt(x,y)?rs[itemAt(x,y)-1]||rs[0]:rd[(x*7+y*13)%rd.length];/* picked art, else the by-tile pick (skipping pick-only art) */if(ART_PNG.has('props/'+n)){src='art/props/'+n+'.png';w=Math.round(w*sc)}}
  let cx=c.x,cy=c.y,z=(x+y)*4+3;
  /* single rocks sit inside their own diamond: no wider than ROCK_W and based nearer the tile's centre, so wide ones don't hang off the map's edge */
  const rock=((k==='boulder'||k==='sandstone')&&src.startsWith('art/props/'));let base=8;if(rock){w=Math.min(w,ROCK_W);base=3}
  const big=k==='boulder'&&REGION_BIG[actBiome().id]&&ART_PNG.has('props/'+REGION_BIG[actBiome().id])&&boulderPairs()[key(x,y)];
  if(big==='skip')return;/* drawn by its partner */
  if(big){const c2=scrC(...big);cx=(c.x+c2.x)/2;cy=Math.max(c.y,c2.y);z=(big[0]+big[1])*4+3;src='art/props/'+REGION_BIG[actBiome().id]+'.png';w=Math.round(T*PROPS[k]*1.9);base=8}
  im.className='prop';im.alt='';im.dataset.k=key(x,y);im.dataset.p=k;im.src=src;if(k==='sandstone'&&(x+y)%2)im.style.transform='scaleX(-1)';
  Object.assign(im.style,{left:cx-w/2+'px',top:cy+base-w+'px',width:w+'px',height:w+'px',zIndex:z});boardEl.appendChild(im)}
/* while choosing a target (attack/heal/ability), the cells you can pick. aim: every tile of the ability's reach (empty ones too) */
function targetCells(){
  if((ui==='target'||ui==='confirm')&&targets.length)return new Set(targets.flatMap(u=>cellsOf(u.x,u.y,u.sz||1).map(c=>key(...c))));
  if(ui==='aim'&&aimSet)return aimSet;return null}
/* each render while targeting: anything drawn in front of a unit you can pick (props, other units, taller blocks) fades to
   see-through, so a target behind a tree, a cliff or an ally is still visible. Cleared as soon as targeting ends. */
function aimFade(){
  const cs=targetCells(),fade=new Set();
  if(cs){const tg=state.units.filter(u=>u.hp>0&&cellsOf(u.x,u.y,u.sz||1).some(c=>cs.has(key(...c))));
    const over=(a,b)=>a.l<b.l+b.w&&b.l<a.l+a.w&&a.t<b.t+b.h&&b.t<a.t+a.h,vis=u=>{const r=uBox(u),hi=uEls[u.id].firstChild.classList.contains('hi');return hi?{l:r.l-8,t:r.t-15,w:64,h:64}:r}/* big sprites (.hi) draw 64px */,css=e=>({l:parseFloat(e.style.left),t:parseFloat(e.style.top),w:parseFloat(e.style.width)||e.offsetWidth,h:parseFloat(e.style.height)||e.offsetHeight});
    for(const t of tg){const b=uBox(t),body={l:b.l+b.w*.2,t:b.t+b.h*.15,w:b.w*.6,h:b.h*.8},z=unitZ(t),d=t.x+t.y+((t.sz||1)-1)*2,h=hOfU(t.x,t.y,t.sz||1);
      for(const u of state.units)if(u!==t&&u.hp>0&&uEls[u.id]&&unitZ(u)>z&&over(body,vis(u)))fade.add(uEls[u.id]);
      boardEl.querySelectorAll('img.prop').forEach(im=>{if(+im.style.zIndex>z&&over(body,css(im)))fade.add(im)});
      boardEl.querySelectorAll('.blk').forEach(bk=>{const[x,y]=bk.dataset.k.split(',').map(Number);if(x+y>d&&vhOf(x,y)>h&&over(body,css(bk))){fade.add(bk);const tl=boardEl.querySelector(`.tile[data-k="${bk.dataset.k}"]`);if(tl)fade.add(tl)}})}}
  /* choosing where to move: props, units and taller blocks in front of a blue tile fade too, so a hidden tile can be seen and clicked */
  if(ui==='move'&&moveSet){const css=e=>({l:parseFloat(e.style.left),t:parseFloat(e.style.top),w:parseFloat(e.style.width)||e.offsetWidth,h:parseFloat(e.style.height)||e.offsetHeight}),
    over=(a,b)=>a.l<b.l+b.w&&b.l<a.l+a.w&&a.t<b.t+b.h&&b.t<a.t+a.h,at=k=>k.split(',').map(Number),
    tiles=[...moveSet.keys()].map(k=>{const tl=boardEl.querySelector(`.tile[data-k="${k}"]`);if(!tl)return null;const[x,y]=at(k);return{d:x+y,h:vhOf(x,y),b:css(tl)}}).filter(Boolean),
    hides=(d,b,taller)=>tiles.some(t=>d>t.d&&(taller==null||taller>t.h)&&over(t.b,b));
    boardEl.querySelectorAll('img.prop').forEach(im=>{const[x,y]=at(im.dataset.k);if(hides(x+y,css(im)))fade.add(im)});
    for(const u of state.units)if(u.id!==sel&&u.hp>0&&uEls[u.id]&&hides(u.x+u.y+((u.sz||1)-1)*2,uBox(u)))fade.add(uEls[u.id]);
    boardEl.querySelectorAll('.blk').forEach(bk=>{const[x,y]=at(bk.dataset.k);if(hides(x+y,css(bk),vhOf(x,y))){fade.add(bk);const tl=boardEl.querySelector(`.tile[data-k="${bk.dataset.k}"]`);if(tl)fade.add(tl)}})}
  boardEl.querySelectorAll('.vfade').forEach(e=>{if(!fade.has(e))e.classList.remove('vfade')});fade.forEach(e=>e.classList.add('vfade'))}
/* each render: tall props fade when a unit stands just behind them */
function propsRender(){
  const occ=new Set(state.units.filter(u=>u.hp>0).flatMap(u=>cellsOf(u.x,u.y,u.sz||1).map(c=>key(...c))));
  boardEl.querySelectorAll('img.prop').forEach(im=>{const[x,y]=im.dataset.k.split(',').map(Number),k=im.dataset.p;
    im.classList.toggle('fade',PROPS[k]>=1&&[[x-1,y],[x,y-1],[x-1,y-1]].some(([a,b])=>occ.has(key(a,b))))})}

/* ---- height maps ----
   Every region's battle and boss maps have hand-made height maps (see 16-maps-battles.js; edit them with tools/map-editor.html).
   Any outdoor map without one (the towns) gets one generated from its own layout,
   the same every time (seeded by the map's name):
   - smooth rolling noise, higher toward the top of the map (where the enemies wait), scaled by the region's profile
   - water, lava, the frozen lake and quicksand are the low ground; the starting rows are flat ground
   - no step between walkable tiles is more than 1, so every unit can still go everywhere it could before
   - rocks, walls and other solid tiles sit at the height of the ground around them */
/* HPROF: height profile per region. a = how tall the hills get (in steps); swamp = flat with only sand and mangrove raised 1 step; dune = rolling dune ridges */
const HPROF={swamp:{a:1,swamp:1},forest:{a:2},mountain:{a:3},desert:{a:2,dune:1},snow:{a:3},cavern:{a:2},heart:{a:2}};
function autoHeights(id,m,P){
  const H=m.map.length,W=m.map[0].length,a=P.a;
  const rnd=(x,y,i)=>{let h=2166136261;for(const c of id+'|'+x+'|'+y+'|'+i)h=Math.imul(h^c.charCodeAt(0),16777619);return((h>>>0)%10007)/10007};
  const sm=t=>t*t*(3-2*t),noise=(x,y,s,i)=>{const gx=x/s,gy=y/s,x0=Math.floor(gx),y0=Math.floor(gy),fx=sm(gx-x0),fy=sm(gy-y0),v=(X,Y)=>rnd(X,Y,i);
    const top=v(x0,y0)+(v(x0+1,y0)-v(x0,y0))*fx,bot=v(x0,y0+1)+(v(x0+1,y0+1)-v(x0,y0+1))*fx;return top+(bot-top)*fy};
  const T=(x,y)=>TER[m.map[y][x]],low=t=>['water','mud','lava','ice','quicksand'].includes(t.k)||P.swamp&&t.k==='shallow',solid=t=>t.c>=99&&!low(t);
  const ph=rnd(0,0,9)*6.28,starts=new Set((m.start||[]).map(([x,y])=>x+','+y));
  const h=[];for(let y=0;y<H;y++){h.push([]);for(let x=0;x<W;x++){const t=T(x,y);let v;
    if(P.swamp)v=['sand','mangrove'].includes(t.k)?1:0;
    else{const n=P.dune?.5+.5*Math.sin(x*.85+y*.45+ph)*(.6+.4*noise(x,y,3,1)):.65*noise(x,y,4,0)+.35*noise(x,y,2,1);
      v=Math.round(n*a*1.15+(1-y/(H-1))*a*.85-.35*a)}
    if(low(t)||y>=H-2||starts.has(x+','+y))v=0;else if(y===H-3)v=Math.min(v,1);
    h[y].push(Math.max(0,Math.min(a+1,v)))}}
  /* no step of more than 1 between walkable tiles (only ever lowers, toward the fixed low ground) */
  const walk=(x,y)=>!solid(T(x,y));
  for(let changed=true;changed;){changed=false;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!walk(x,y))continue;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H||!walk(nx,ny))continue;
        if(h[y][x]>h[ny][nx]+1){h[y][x]=h[ny][nx]+1;changed=true}}}}
  /* solid tiles sit on the highest ground next to them */
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!walk(x,y)){let best=-1;
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<W&&ny<H&&walk(nx,ny))best=Math.max(best,h[ny][nx])}
    if(best>=0)h[y][x]=best}
  return h.map(r=>r.join(''));
}
for(const b in BIOMES){const B=BIOMES[b],P=HPROF[b];if(!P)continue;
  for(const id of[...(B.maps||[]),B.bossMap,'town_'+b]){const m=MAPS[id];if(m&&!m.h)m.h=autoHeights(id,m,P)}}

/* ---- Prisms (maps with prisms:1) ----
   Light runs in straight lines between gem crystals in the same row or column, over the open floor between them.
   A unit standing in a beam attacks with +15 Hit and +10 Crit (calc in 06-rules.js). Walls, rocks and other crystals block a beam. */
const PRISM_HIT=15,PRISM_CRIT=10;
function beamSet(){const s=new Set();if(!BATTLE||!BATTLE.prisms)return s;const gem=(x,y)=>!!GEM_ART[ter(x,y).k];
  const run=(cells)=>{let last=-1;cells.forEach(([x,y],i)=>{if(gem(x,y)){if(last>=0&&i-last>1&&cells.slice(last+1,i).every(([a,b])=>ter(a,b).c<99&&!gem(a,b)))cells.slice(last+1,i).forEach(([a,b])=>s.add(key(a,b)));last=i}else if(ter(x,y).c>=99)last=-1})};
  for(let y=0;y<MH;y++)run(Array.from({length:MW},(_,x)=>[x,y]));for(let x=0;x<MW;x++)run(Array.from({length:MH},(_,y)=>[x,y]));return s}
const inBeam=u=>!!(BATTLE&&BATTLE.prisms&&beamSet().has(key(u.x,u.y)));
function beamFade(){const B=beamSet();boardEl.querySelectorAll('.tile[data-k]').forEach(e=>e.classList.toggle('beam',B.has(e.dataset.k)))}
/* ---- the Glowing Grotto (maps with dark:1) ----
   The cave is dark: you only see what your units (3 tiles round each) or a glowing crystal (2 tiles round each gem tile) light up.
   Enemies in the dark are hidden: they can't be targeted or inspected, and don't show in the danger zone. They still see you. */
const LIGHT_UNIT=3,LIGHT_GEM=2;let LIT=null;
function litSet(){const s=new Set(),add=(cx,cy,r)=>{for(let y=Math.max(0,cy-r);y<=Math.min(MH-1,cy+r);y++)for(let x=Math.max(0,cx-r);x<=Math.min(MW-1,cx+r);x++)if(Math.abs(x-cx)+Math.abs(y-cy)<=r)s.add(key(x,y))};
  for(const u of state.units)if(u.team==='p'&&u.hp>0&&!u.wall)add(u.x,u.y,LIGHT_UNIT);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(GEM_ART[ter(x,y).k])add(x,y,LIGHT_GEM);return s}
/* a hidden side room (BATTLE.hide {area:[x0,y0,x1,y1],door:[[x,y]...]}): not drawn and not walkable until one of yours steps on a door tile */
const hiddenAt=(x,y)=>{const h=typeof BATTLE!=='undefined'&&BATTLE&&BATTLE.hide;if(!h||BATTLE.revealed)return false;const a=h.area;return x>=a[0]&&y>=a[1]&&x<=a[2]&&y<=a[3]};
function revealCheck(){const h=BATTLE&&BATTLE.hide;if(!h||BATTLE.revealed||!state)return;
  if(!state.units.some(u=>u.team==='p'&&u.hp>0&&h.door.some(([x,y])=>u.x===x&&u.y===y)))return;BATTLE.revealed=1;sfx('item');toast('A hidden room! Chests lie beyond the wall.');buildBoard()}
function hiddenFade(){if(!BATTLE||!BATTLE.hide)return;for(const u of state.units)if(uEls[u.id])uEls[u.id].classList.toggle('hid',hiddenAt(u.x,u.y))}
const unseen=u=>hiddenAt(u.x,u.y)||!!(BATTLE&&BATTLE.dark&&u.team==='e'&&!(LIT||litSet()).has(key(u.x,u.y)));
function darkFade(){if(!BATTLE||!BATTLE.dark){LIT=null;return}LIT=litSet();
  boardEl.querySelectorAll('.tile[data-k],.blk[data-k],img.prop[data-k]').forEach(e=>e.classList.toggle('unlit',!LIT.has(e.dataset.k)));
  for(const u of state.units)if(u.team==='e'&&uEls[u.id])uEls[u.id].classList.toggle('hid',!LIT.has(key(u.x,u.y)))}

/* Sobek's Mire: BUBBLE_N random Ankle-deep Water tiles bubble every 5s or so (Sevarihk's swamp bubbles; each tile starts at its own point).
   Picked once a battle (BATTLE.bubbles) so they stay put when the board is redrawn */
const BUBBLE_N=4;
function bubbleAt(x,y){if(!BATTLE||BATTLE.biome!=='swamp'||ter(x,y).k!=='shallow')return;
  if(!BATTLE.bubbles){const all=[];for(let b=0;b<MH;b++)for(let a=0;a<MW;a++)if(ter(a,b).k==='shallow')all.push(key(a,b));BATTLE.bubbles=all.sort(()=>Math.random()-.5).slice(0,BUBBLE_N)}
  if(!BATTLE.bubbles.includes(key(x,y)))return;
  const d=document.createElement('div'),c=scrC(x,y),w=Math.round(T*.7);d.className='bubbles';
  Object.assign(d.style,{left:c.x-w/2+'px',top:c.y-w/2+'px',width:w+'px',height:w+'px',zIndex:(x+y)*4+1,animationDelay:-((x*13+y*7)%50)/10+'s'});boardEl.appendChild(d)}
