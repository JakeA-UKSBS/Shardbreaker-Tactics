/* Desert, snow and cavern regions, music, battle maps, Defence maps and genBattle() */
/* ---- new regions: Sandstone Desert, Frostveil Reaches, Gemstone Caverns ---- */
/* fields: see the CLASSES key in 01-data.js */
Object.assign(CLS,{
  SandWorm:{n:'Sand Worm',w:['heavy'],body:'worm',mov:4,wade:true},
  Armadillo:{n:'Armadillo',w:['heavy'],body:'beast',mov:4},Scorpion:{n:'Scorpion',w:['blade'],body:'beast',mov:5},
  PyriteColossus:{n:'Pyrite Colossus',w:['heavy'],body:'cubes',mov:0},
  FrostWolf:{n:'Frost Wolf',w:['blade'],body:'beast',mov:6,wade:true},FrostWorm:{n:'Frost Worm',w:['heavy'],body:'worm',mov:4,wade:true},
  AmethystGolem:{n:'Amethyst Golem',w:['heavy'],body:'golem',mov:4},
  CaveBat:{n:'Cave Bat',w:['blade'],body:'beast',mov:6},
  AmethystTurtle:{n:'Amethyst Turtle',w:['heavy','art'],body:'turtle',mov:0},
  HollowBear:{n:'Hollow Bear',w:['heavy'],body:'bear',mov:4},
  /* the Yeti keeps the golem body for rules, its art is Rhi's art/bosses/yeti.png */
  IceGolem:{n:'Ice Golem',w:['heavy'],body:'vest',mov:4,wade:true,crit:5},
  Yeti:{n:'Yeti',w:['heavy'],body:'golem',mov:4,wade:true},
  Sage:{n:'Sage',w:['art'],body:'robe',mov:0},
  /* a Cracked Wall (X tile): an object anyone can attack (team 'o', see wallUnits); when it breaks the tile turns to rubble */
  CrackedWall:{n:'Cracked Wall',w:[],body:'wall',mov:0},
  Vase:{n:'Vase',w:[],body:'wall',mov:0},
  AmethystCrystal:{n:'Amethyst Crystal',w:[],body:'wall',mov:0},
  WardCrystal:{n:'Ward Crystal',w:[],body:'wall',mov:0},
  /* a Great Tree (T tile): the same kind of object, 25 HP, a Plant (fire burns it at double damage) */
  GreatTree:{n:'Great Tree',w:[],body:'wall',mov:0},
  /* a Barricade (Z tile): a wooden barricade, 15 HP; broken, the tile becomes the ground beside it */
  Barricade:{n:'Barricade',w:[],body:'wall',mov:0},
  /* a Keep Crystal (a map's guard tiles, e.g. The Breach's sapphires): on your side, only enemies hit it; lose the fight if one is destroyed */
  KeepCrystal:{n:'Keep Crystal',w:[],body:'wall',mov:0},
  /* the villager you protect in some Defence fights (team 'g'): stays put, can't fight back; lose the fight if they fall */
  Villager:{n:'Villager',w:[],body:'robe',mov:0}
});
/* elemental resistances (half damage): the monsters 5e would call immune */
for(const[k,e]of Object.entries({HellHound:'fire',MagmaDragon:'fire',MagmaSprite:'fire',BoulderGolem:'fire',FrostWolf:'ice',FrostWorm:'ice',Yeti:'ice'}))if(CLS[k])CLS[k].res=e;
IT.batBite={n:'Bite',t:'blade',kind:'claw',mt:4,hit:90,crit:5,r:[1,1],uses:99,key:'bite'};/* the Cave Bat's bite: weaker than the big Bite */
IT.crystalBall={n:'Crystal Ball',t:'item',kind:'orb',uses:1,key:'crystalBall'};
IT.crystalShards={n:'Crystal Shards',t:'art',kind:'talisman',el:'earth',mt:7,hit:80,crit:10,r:[1,2],uses:99,mag:true,key:'crystalShards'};
/* fields: see the ENEMY STATS key in 01-data.js (b/g order: HP, Str, Mag, Skl, Spd, Lck, Def, Res) */
Object.assign(FOE,{
  CrackedWall:{b:[20,0,0,0,0,0,3,0],g:[0,0,0,0,0,0,0,0],items:[]},
  Vase:{b:[1,0,0,0,0,0,0,0],g:[0,0,0,0,0,0,0,0],items:[]},/* one hit breaks it */
  AmethystCrystal:{b:[10,0,0,0,0,0,3,3],g:[0,0,0,0,0,0,0,0],items:[]},/* breaks into shards (the Amethyst Geode) */
  WardCrystal:{b:[14,0,0,0,0,0,3,3],g:[0,0,0,0,0,0,0,0],items:[]},/* while one stands, every enemy is warded (WARD_POW, WARD_DEF) */
  GreatTree:{b:[25,0,0,0,0,0,2,0],g:[0,0,0,0,0,0,0,0],items:[]},
  Barricade:{b:[15,0,0,0,0,0,2,0],g:[0,0,0,0,0,0,0,0],items:[]},
  KeepCrystal:{b:[20,0,0,0,0,0,3,3],g:[0,0,0,0,0,0,0,0],items:[]},
  Villager:{b:[24,0,0,0,3,0,4,4],g:[0,0,0,0,0,0,0,0],items:[]},
  SandWorm:{b:[20,6,0,4,4,1,4,1],g:[.35,.5,0,.35,.35,.35,.35,.35],items:['bite']},
  /* the desert's beasts (Rhi): a tough armadillo that rolls into foes, and a fast scorpion with a poison sting */
  Armadillo:{b:[22,6,0,3,4,1,6,2],g:[.4,.45,0,.35,.35,.25,.4,.35],items:['armClaws']},
  Scorpion:{b:[17,6,0,6,7,2,4,2],g:[.35,.5,0,.4,.4,.35,.35,.35],items:['pincers']},
  FrostWolf:{b:[16,5,0,4,7,1,2,2],g:[.35,.5,0,.35,.35,.35,.35,.35],items:['fangs']},
  FrostWorm:{b:[21,6,0,4,4,1,5,2],g:[.35,.5,0,.35,.35,.35,.35,.35],items:['bite']},
  IceGolem:{b:[24,8,8,3,3,0,5,1],g:[.4,.5,.5,.35,.35,.35,.35,.35],items:['slam']},
  AmethystGolem:{b:[22,7,0,3,2,0,9,3],g:[.35,.5,0,.35,.35,.25,.5,.5],items:['slam']},
  CaveBat:{b:[14,5,5,5,8,2,1,2],g:[.3,.5,.5,.35,.35,.35,.35,.35],items:['batBite']}
});
/* GEMS: crystal colours (green, red, blue, gold, violet) */
const GEMS=['#3aa86a','#c8323a','#3a5ac8','#c8a83a','#9a5ac8'];
/* fields: see the TERRAIN key in 01-data.js */
Object.assign(TER,{
  'D':{n:'Deep Mud',k:'mud',c:99,av:0,df:0},/* impassable mud: paint it where a map wants mud rather than water */
  'k':{n:'Sandstone Rocks',k:'sandstone',c:99,av:0,df:0},'^':{n:'Boulders',k:'boulder',c:99,av:0,df:0},'z':{n:'Quicksand',k:'quicksand',c:1,av:0,df:0,slow:true},'C':{n:'Cactus',k:'cactus',c:2,av:10,df:0},
  'o':{n:'Snow',k:'snow',c:1,av:0,df:0},'a':{n:'Blue Agate',k:'agate',c:2,av:10,df:2},'i':{n:'Frozen Lake',k:'ice',c:1,av:-10,df:0},
  'c':{n:'Cave Floor',k:'cave',c:1,av:0,df:0},'x':{n:'Iridescent Rock',k:'cavewall',c:99,av:0,df:0},
  'e':{n:'Emerald Cluster',k:'emerald',c:2,av:10,df:2},'u':{n:'Ruby Cluster',k:'ruby',c:2,av:10,df:2},'p':{n:'Sapphire Cluster',k:'sapphire',c:2,av:10,df:2},
  /* the Heart of the Blight: scorched ground with glowing gem veins, blighted gem clusters and crystal spires */
  'S':{n:'Scorched Ground',k:'scorch',c:1,av:0,df:0},'G':{n:'Blighted Emerald',k:'bgem-g',c:2,av:10,df:2},'U':{n:'Blighted Ruby',k:'bgem-r',c:2,av:10,df:2},
  'P':{n:'Blighted Sapphire',k:'bgem-b',c:2,av:10,df:2},'Y':{n:'Blighted Amethyst',k:'bgem-v',c:2,av:10,df:2},
  /* Tom's orange and yellow crystals as terrain too */'h':{n:'Blighted Amber',k:'bgem-o',c:2,av:10,df:2},'q':{n:'Blighted Citrine',k:'bgem-y',c:2,av:10,df:2},'K':{n:'Crystal Spire',k:'spire',c:99,av:0,df:0},
  /* forts and ruins: stone walls (W) and sandstone ruins (Q) stand 2 levels up and block everything, fliers too; a Cracked Wall (X)
     is the same but can be broken (it holds a CrackedWall object with HP: break it and the tile becomes Rubble); Flagstones (F) are a fort's floor */
  'W':{n:'Stone Wall',k:'wall',c:99,av:0,df:0},'X':{n:'Cracked Wall',k:'crackwall',c:99,av:0,df:0},'V':{n:'Vase',k:'vase',c:99,av:0,df:0},'J':{n:'Amethyst Crystal',k:'amcrystal',c:99,av:0,df:0},'M':{n:'Ward Crystal',k:'wardcrystal',c:99,av:0,df:0},'Z':{n:'Barricade',k:'barricade',c:99,av:0,df:0},'H':{n:'Amethyst Shards',k:'cave',c:1,av:0,df:0,shards:1},'Q':{n:'Sandstone Ruin',k:'ruin',c:99,av:0,df:0},
  'F':{n:'Flagstones',k:'flagstone',c:1,av:0,df:0},
  /* a cobbled Stone Bridge (B) and a Dirt Path (P): plain ground, just drawn differently */
  'B':{n:'Stone Bridge',k:'stonebridge',c:1,av:0,df:0},'A':{n:'Dirt Path',k:'path',c:1,av:0,df:0},
  /* a Great Tree (T) blocks the way and holds a GreatTree object with HP; fell it and it crashes over away from whoever felled it
     (fellTree), turning up to 2 tiles into a Fallen Log (L): a bridge over water, cover on land, 10 damage to foes caught under it */
  'T':{n:'Great Tree',k:'greattree',c:99,av:0,df:0},'L':{n:'Fallen Log',k:'log',c:1,av:10,df:0}
});
texStyle.textContent+=['sandstone','quicksand','snow','ice','cave','cavewall','scorch','spire'].map(k=>`.t-${k}{background:url(${bioTile2(k)}) 0 0/100% 100%}`).join('');
texStyle.textContent+=['wall','ruin','flagstone'].map(k=>`.t-${k}{background:url(${bioTile2(k)}) 0 0/100% 100%}`).join('')+`.t-log{background:url(${bioTile2('log')}) 0 0/100% 100%}.t-crackwall{background:url(${bioTile2('wall-cracked')}) 0 0/100% 100%}.t-stonebridge{background:url(${ART_PNG.has('tiles/stonebridge')?'art/tiles/stonebridge.png':bioTile2('wall')}) 0 0/100% 100%}.t-path{background:url(${bioTile2('path')}) 0 0/100% 100%}`;
texStyle.textContent+=`.tile.frz{background:url(${bioTile2('ice')}) 0 0/100% 100% !important}`;/* water frozen by an ice ability */
/* fields: see the REGIONS key in 15-regions-monsters.js */
Object.assign(BIOMES,{
  desert:{n:'Sandstone Desert',bg:'#4a3a24',town:['n','k'],townN:'Ancient Town',townMaps:['desertDef2'],d:'Dunes and sandstone ruins under a white sun. Sand worms hunt beneath the dunes, and the quicksand swallows the careless.',
    tip:['desert','Quicksand','A unit that starts its turn in quicksand has 1 less Move. Sandstone rocks block the way.'],
    maps:['dunes','oasis','canyon','desert2'],bossMap:'sunTemple',pool:[['SandWorm',4],['Scorpion',4],['Armadillo',3]],elitePool:[['Armadillo',3],['Scorpion',3],['SandWorm',2]],
    boss:{name:'The Pyrite Colossus',cls:'PyriteColossus',mov:3,s:[42,13,0,5,3,2,12,7],items:['slam'],skill:'steadfast'}},
  snow:{n:'Frostveil Reaches',bg:'#2a3a4e',town:['o','a'],townN:'Hill Village',townMaps:['snowDef2'],d:'Snowfields studded with blue agate. Frost wolves hunt the drifts, and ice worms tunnel beneath them.',
    tip:['snow','Frozen lakes','Frozen lakes give −10 Avoid; blue agate gives +10 Avoid and +2 Def.'],
    maps:['tundra','frozenLake','agateField','frostBridge','frostCrossing','snow2'],bossMap:'agateSpire',pool:[['FrostWolf',4],['FrostWorm',2,4],['IceGolem',2,5]],elitePool:[['FrostWorm',3],['IceGolem',2],['FrostWolf',2]],
    boss:{name:'The Yeti',cls:'Yeti',mov:4,s:[42,13,0,6,5,2,9,8],items:['slam'],skill:'wrath'}},
  cavern:{n:'Gemstone Caverns',bg:'#2a2436',town:['c','e'],townN:'Glowing Grotto',townMaps:['cavernDef2'],d:'Caves glittering with emerald, ruby and sapphire, and golems made of the gems themselves.',
    tip:['cavern','Gem clusters','Gem clusters give +10 Avoid and +2 Def. The cave walls can’t be crossed.'],
    maps:['geode','mineshaft','glitter','cavern2'],bossMap:'amethystHollow',pool:[['CaveBat',4],['AmethystGolem',3,2]],elitePool:[['AmethystGolem',3],['CaveBat',2]],
    boss:{name:'The Amethyst Turtle',cls:'AmethystTurtle',s:[46,11,8,5,2,3,14,11],items:['slam','crystalShards'],skill:'steadfast'}}
});
Object.assign(BIOMES.swamp,{town:['n','v'],townN:'Bog Maze',townMaps:['swampDef2']});Object.assign(BIOMES.forest,{town:['.','f'],townN:'The Breach',townMaps:['forestDef2']});Object.assign(BIOMES.mountain,{town:['b','m'],townN:'Defence',townMaps:['mountainDef2']});
for(const k in BIOMES)BIOMES[k].id=k;
/* region name with its article: 'the Frostveil Reaches', 'The Labyrinth', 'Amberwood' */
const theN=B=>B.noThe||/^The /.test(B.n)?B.n:'the '+B.n,TheN=B=>{const t=theN(B);return t[0].toUpperCase()+t.slice(1)};
/* acts 1 and 2 are drawn from the regions; act 3 is always the Heart of the Blight */
const ACTS=3;
/* REGION_ACTS: the regions each act draws from, so monsters can be balanced for their act */
const REGION_ACTS=[['forest','swamp','desert'],['mountain','snow','cavern']];
const MUSIC={title:'music/title.mp3',tavern:'music/tavern.mp3',desert:'music/desert.mp3'};/* region music by Tivien (the desert); Sobek's Mire keeps just its swamp ambience; regions without music just have their ambience */
/* music sits under the battle sounds: MUSIC_VOL is the overall level, MUSIC_TRACK_VOL turns single tracks down further */
const MUSIC_VOL=.3,MUSIC_TRACK_VOL={desert:.5};
const musicVol=()=>MUSIC_VOL*(MUSIC_TRACK_VOL[bgmKey]??1)*(settings.volMusic??1);
let bgm=null,bgmKey='';
/* Background music: music/title.mp3 and music/tavern.mp3. Missing files are skipped. */
/* ambience: a region's sound, looping on its map, events and battles (under its music, if it has any) */
const AMBIENCE={swamp:'sfx/swamp-ambience.mp3'};let amb=null,ambKey='';
function ambience(k){k=k||'';if(k===ambKey&&amb)return;ambKey=k;try{if(amb)amb.pause();amb=null;if(!settings.sound||!AMBIENCE[k])return;amb=new Audio(AMBIENCE[k]);amb.loop=true;amb.volume=.35*(settings.volAmb??1);amb.play().catch(()=>{})}catch(_){}}
/* in a region: its music (if it has any) and its ambience */
function regionSound(k){music(MUSIC[k]?k:null);ambience(k)}
/* Options volume sliders: apply to what's playing now */
function applyVol(){if(AU.out)AU.out.gain.value=SFX_VOL*(settings.volSfx??1);if(bgm)bgm.volume=musicVol();if(amb)amb.volume=.35*(settings.volAmb??1)}
function music(k){if(k===bgmKey&&bgm)return;bgmKey=k;try{if(bgm)bgm.pause();bgm=null;if(!settings.sound||!MUSIC[k])return;bgm=new Audio(MUSIC[k]);bgm.loop=true;bgm.volume=musicVol();bgm.play().catch(()=>{})}catch(_){}}

/* BATTLE MAPS: n = name, map = rows of terrain letters (top row first, see TER for each letter), start = [x, y] tiles your units deploy on. */
const MAPS={
  /* Swamp */
  flats:{n:"Mangrove Flats",map:["ss___AAAssss___","ss___AAAssss___","vv___AAAssvwww_","ssssssssssvwww_","sssssssssswwww_","sssvvsssswwwsvv","AAssssssvwwsssA","AAssssssvsssssA","AAssvvssssssssA","ssssswwwsssssss","sssswwwwsssssss","vvswwwwwsssvssv","__sssssAAAAsssv","_____AAAAAAssv_","_____AAAAAAssv_"],start:[[8,12],[9,12],[10,12],[8,13],[9,13],[10,13]]},
  road:{n:"Sunken Road",map:["__wwwwwwwwwww__","wwwsssssssAAwww","wsAwsAssssAsssw","wsAwwwAAssAAAAw","wsAAAAwAAAAsAAw","wssssAwsssAAAAw","AAAAsAwwssAsAAA","AAAAAsssssAsAAA","wsAAsAAAwsssAAw","wAAAAssAwwsssAw","wAssAAssAAwwsAw","wAAAAAssssAwwsw","wwwAsAAsnssAwww","_wwwwwwsnwwwwww","_______sns_____"],start:[[8,14],[7,14],[9,14],[8,13],[7,12],[9,12]]},
  bog:{n:"Bog Pools",map:["vvssswwwwwws___","vvssswwwwwwss__","ssssssAAAssssss","wwssssAAAAAAAss","wwssssAAAAAAAAs","wwsssvssAAAAAss","sssssswwwvvAAAs","sssssswwwwvsAAs","AAAssswwwwwsAAA","AAAAAswwwwwsAAA","AAAAAswwwwwsAAA","AAAAAAAAAAAsvvs","_AAAAAAAAAAsss_","__AAAAAAAAAss__","__AAAAAAAAAss__"],start:[[6,14],[7,14],[5,13],[6,13],[7,13],[8,13]]},
  lair:{n:"Krondis’s Lair",map:["_____ssssss____","__sssssssssss__","__sAAnnnnnnns__","_ssAnnnnnnnnss_","ssAAnnnnAAAAAss","vvnnnnnnnAAvAAA","nnnnAAnnnnnAvAv","nnnnAAsnnnnnAnv","nvnnnAssnnnnAnn","nAssnAAsnnnnvns","AAsAnnAsnnnnnns","AssAnnAsnnnnsss","AsAvnnnnnnvnssn","ssAAnnnnnvnnssn","AAAnnnnnnnnnnsn","Dnnnnnnnnnnnnss","vDnnnnnnnnnnnnn","_vDvvnnnnnns___","__vDvvssssss___","___DDDDDsss____"],start:[[6,16],[7,16],[5,15],[6,15],[7,15],[8,15]],boss:[7,3]},
  /* Amberwood */
  woodland:{n:"Woodland",map:["..ffff.._______","f.............f","f............ff","....f........ff","...ff.^^.......","......^^ff.....","...............","...........y...",".....f.........","..f....ff..f...","..f....f...f.f.",".............f.","...............","f...........___","ff..........___"],start:[[0,11],[2,14],[0,12],[1,13],[2,13],[1,12]]},
  brook:{n:"Black Brook",map:["..www.y.....F.y","f.www....f.FF..",".Twww....FFF.f.","..www...FF.....",".fwww..BB......","...wwwBB...T..f","y...wBB.....^..","....BBwwwBB....","....B.wwBBw....","f..FF...Bwwww..","...F..f....ww..","...FF......wws.",".f..F.......www","...FFf....f..ww","...F...fwwwwy.w"],start:[[0,7],[0,6],[0,5],[1,10],[2,10],[1,11]]},
  clearing:{n:"Hunter’s Clearing",map:[".....yy....y...","......y....y...","..........yy...","......y...y...y","yy..y..y.....yy",".y.yy.....yyyy.","...............","...............","yy....yy.yy....",".yy..yy...yyyyy","...............","...............","_....y.yyy...._","__..yy.y....___","___.y..y.._____"],start:[[13,6],[13,7],[13,8],[14,6],[14,7],[14,8]]},
  heart:{n:"The Hollow Heart",map:["___...yy......^^w...","_...............wwww",".................T..","....T.............._","..................._","............T......_","..................._","y..P...........P..._","y..................y","yy....T............y",".y.................y","...................y",".^...........T.....y",".^..P.............yy","....................","y...................","yy..T...........T...",".yy.................","..y..___........y.._","..yy_____...yyyyy.__"],start:[[6,17],[7,17],[8,17],[8,18],[9,18],[10,18]],boss:[9,2]},
  /* Volcanic Isle */
  fields:{n:'Magma Fields',map:["bbbbblllbbbbbbR","bbbbblllbbbbbbR","mmbbbblllbbbbbb","bbbbbbbblllbmmb","bbbbbbbblllbmmb","bbbbbbbbbllbbbb","bbmbbbbbbbbbbbb","bbmbbbbbbbbbbbb","bbblllbbbbbmbbb","bbbbbllllbbbbbb","bbbbbllllbbbbbb","mmbbbbbbbbbbbbm","bbbbbbbbbbbbbbb","bbbbbbbbbbbbbbb","bbbbbbbbbbbbbbb"],start:[[6,14],[7,14],[5,14],[8,14],[6,13],[7,13]]},
  volcanoEdge:{n:"Volcano Edge",map:["___mmbbbbbbbbm__","mmbbbbbbbbbbbbbb","mbbbbmmbbbbbbbbb","bbbbbllllbbbbbbb","bbbbllllllmmbbll","bbbllllllllmbblb","bbbllllllllbbbbb","bbmllllllllbbbbb","bbbmlllllllbbbbb","blbblllllllmbbbb","llbbbllllllmbbbm","bbbbbblllbmmbbbm","bbbbbbbbbbbbbbbm","mbbbbbbbbbbbbbbm","mmbbbbbbbbbbbbmm","_mmbbbbbbbbbbbm_"],start:[[2,13],[3,13],[4,13],[3,14],[4,14],[5,14]]},
  ridge:{n:'Rockslide Ridge',map:["bbbbbbRRbbbbbbl","bbbbbbRRbbbbbbl","mmRbbbbbbbbbbbl","bbbRRbbbbbbllll","bbbRRbbbbbbllll","bbbRRRbbbRRlbbb","bbbbbbbbbbbblll","bbbbbbbbbbbblll","lllbbbmmbbbbbbl","bblbbbbbbbbmbbb","bblbbbbbbbbmbbb","lllbbRbbbbbbbbb","llbbbbbbbbbbbbb","llbbbbbbbbbbbbb","llbbbbbbbbbbbbb"],start:[[6,14],[7,14],[5,14],[8,14],[6,13],[7,13]]},
  crater:{n:"Dragon’s Crater",map:["lllbbbbbbbbbbbb^llb_","bblllbbbbbbbbb^^lbb_","bbbblbbbbbbbbbllbb__","^bbblbbbbbbbbblbbb__","^bbbblbbbbbbbblbbb^_","^bbllbbbbbbbbblllb^^","^^bllbbbbbbbbblllbb^","^bblbbbbbbbbbbbblbb^","^bblbmmbbbbbbmbblbb_","^bllbmmbbbbbbmbblb__","^blbbbbblllbbbbllb__","^blbbbbllllllbblbbb_","^blbbbbllllllbbllbb_","_bllbbbblllbbbbblbb_","_blbmbbbbbbbbbmmlbb_","_blbmbbbbbbbbbmmlbb_","bblbbbbbbbbbbbbblbb_","bbllbbbbbbbbbbbblbb_","bbblbbbbbbbbbbbblbb_","bblbbbbbbbbbbbbblbb^","bbbbblbbbbbbblbbbbb^","bbbbblbbbbbbblbbbbb^","bbbbblbbbbbbblbbbbb^","_bbblbbbbbbbbllbbbb^","_bbllbbbbbbbbbllllll"],start:[[8,23],[9,23],[10,23],[8,24],[9,24],[10,24]],boss:[8,5]},
};
Object.assign(MAPS,{
  /* Act 3: the Heart of the Blight */
  heartHall:{n:"Hall of Veins",map:["SSSSSSSSSSSSSSSSS","SSSSSSSSSSSSSSSSS","SSSSSSSSSSSSSYYSS","SSSUUSSSSSSSSYYSS","SSSUUSSSSSSSSSSSS","SSSSSSSSSSSSSSSSS","SSSSSSSSSSSSSSSSS","SSSSSSSSSSSSSSSSS","SSSSSSSSSSSSSSSSS","PPSSSSSSSSSSSSSSS","PPSSSSSSSSSSSSSSS","SSSSSSSSSSSSSSGGS","SSSSSSSSSSSSSSGGS","SSSSSSSSSSSSSSSSS","SSSSSSSSSSSSSSSSS","SSSSSSSSSSSSSSSSS"],start:[[7,14],[8,14],[6,14],[9,14],[7,13],[8,13]]},
  heartCore:{n:"Heart Chamber",map:["KKKKKKKKKKKKKKKKKKKK","KSSSSSSSSSSSSSSSSSSK","KSUUSSSSSSSSSSSUUSSK","SSUUUUSSSSSSSUUUUSSS","SSUSSUSSSSSSSUSSUSSS","_SUSSUSSSSSSSUSSUSS_","_SSSSSSSSSSSSSSSSSS_","__SSSSSSSSSSSSSSS___","__YGYPPSSSSSPPGYGS__","_SGSSSSSSSSSSSSSYS__","_SYSSSSSSSSSSSSSGSS_","_SGYGYGSSSSSYGYGYSS_","_SSSSSSSSSSSSSSSSS__","_SSSSSSSSSSSSSSSSS__","__PSSSSSSSSSSSSPSS__","___PSSSSSSSSSSPPSS__","___SSSSSSSSSSSSSSSS_","__SSSSSSSSSSSSSSSSS_","_SSSSSSSSSSSSSSSSSS_","____________________"],start:[[8,16],[9,16],[7,16],[10,16],[8,15],[9,15]],boss:[8,3]},
});
Object.assign(MAPS,{
  dunes:{n:"Shifting Dunes",map:["_nzzz_______kk_","nnzznnnnnnnznkk","nkkCCCnnnnnzzzk","nkzCnnnnkkkknzn","nkznnnnnkknkkzz","zzznnnnnnnnCCnz","zzznnnnnnnnCknn","znnnnnnnnnnknnz","nnnnnknnnnnknzz","nnnnnkkknnnnzzn","nzzznnnnnnnnznn","kCzznnnnnnnCCnn","kCCzznnnnnCCnnn","kkkzzznnnnnnnkk","__kzzznnnnnnnk_"],start:[[6,11],[7,11],[5,11],[8,11],[6,10],[7,10]]},
  oasis:{n:"Oasis",map:["__knnnnwwnnnn__","_kCnnnnwwnnnnk_","_nnnwwwwwwwwnnk","nnnwwwwwwwwwwnn","nnnwwwwwwwwwwwn","nnnwwwwnnwwwwwn","knnwwwCnnnwwwnn","nnnnwwnnnnn==nn","_nnwwwnnnnnwwwn","_nnwwwwnnnwwwwn","knnnwwnnnnnwwnC","kCnnwwnnnnnnwwn","_nnnwwnnnnnnwwn","_nnn==nnnnnnwwn","__knwwnnnnnnwwn"],start:[[7,13],[8,13],[9,13],[8,14],[10,14],[9,14]]},
  canyon:{n:"Sandstone Canyon",map:["nnnnnnzzznnnnnn","nnnnnnzzznnnnnn","nnnkknnnnnnknnn","nnnkknnnnnnknnn","nnnkknnnnnnknnn","nnnnnnnnnnnnnnn","zzznnnkkknnnzzz","zzznnnkkknnnzzz","nnnnnnkkknnnnnn","nnknnnnnnnnnkkn","nnknnnnnnnnnkkn","nnnnnnnnnnnnnnn","nnnnnnnnnnnnnnn","nnnnnnnnnnnnnnn","nnnnnnnnnnnnnnn"],start:[[6,14],[7,14],[5,14],[8,14],[6,13],[7,13]]},
  sunTemple:{n:"Pyrite Ziggurat",map:["kknFFFFFFFFFnnk","kknFFFFFFFFFnnk","nnnFFFFFFFFFnnn","nnkFFFFFFFFFkkn","nnkFFFFFFFFFkkn","nnnFFFFFFFFFnnn","nnnnnnFFFnnnnnn","nnnnnnFFFnnnnnn","kknnnnFFFnnnnnk","nnnnnkFFFkknnnn","nnnnnkFFFkknnnn","nnnnnnnnnnnnnnn","nnnnnnnnnnnnnnn","nnnnnnnnnnnnnnn","nnnnnnnnnnnnnnn"],start:[[6,14],[7,14],[5,14],[8,14],[6,13],[7,13]],boss:[7,0]},
  tundra:{n:"Open Tundra",map:["ooooooooooooooo","ooooooooooooooo","ooooooooaoooooo","ooooo^^^ooooooo","ooooo^^^ooooooo","aaooooooooooooo","ooo^^oooooooooo","ooo^^oooooooooo","ooooooooooooooo","ooooooooa^^ooo^","ooooooooa^^ooo^","ooooooooooooooo","ooooooooooooooo","ooooooooooooooo","ooooooooooooooo"],start:[[6,14],[7,14],[5,14],[8,14],[6,13],[7,13]]},
  frozenLake:{n:"Frozen Lake",map:["___aoooooooooooooaaa","aaaaoooooooooooooooa","aooooooooooooooooooo","oooooooooooooooooooo","ooooooiiiiiiiiiooooo","oooooiaaiioiiiiioooo","oooooiaiiiiiiaiioooo","oooooiiiiiiiiaaioooo","oooooiiiiiiiiiiioooo","ooooooiiaaiiiiiooooo","oooooooiiaiiiii^oooo","ooooooooiiiiii^ooooo","oooooooooiiiiooooooo","ooooooooooiioooooooo","oooooooooooooooooooo","^oooooooooooooooooo^","^^ooooooooooooooooo^","_^oooooooooooooooo^^","_^^ooooooooooooooo__","___^^oooooooooooo___"],start:[[2,13],[3,14],[4,15],[2,14],[3,15],[4,16]]},
  agateField:{n:"Agate Field",map:["ooooooooooooooo","ooooooooooooooo","ooaaaooo^^^oaaa","oo^oooaaaoooooo","oo^oooaaaoooooo","oo^ooo^^ooooooo","oooaao^^ooooaao","oooaao^^ooooaao","ooooooooooooooo","aao^^oooooooaao","aao^^oooooooaao","ooooooooooooooo","ooooooooooooooo","ooooooooooooooo","ooooooooooooooo"],start:[[6,14],[7,14],[5,14],[8,14],[6,13],[7,13]]},
  agateSpire:{n:"Yeti’s Domain",map:["aaoooooooooooooooooa","oooooooooooooooooooo","oooaaooooooooooooaoo","oooaaooooooooooooaoo","ooooooooo^^ooooooooo","ooo^^ooooooooooooooo","ooo^^ooooooooooooooo","oooooooooaaaooo^^ooo","oooooooooooooooooooo","oooooooooooooooooooo","oooooaooooooooaooooo","oooooooooooooooooooo","oooooooooooooooooooo","oooooooooooooooooooo","oooooooooooooooooooo","oooooooooooooooooooo","oooooooooooooooooooo","oooooooooooooooooooo","oooooooooooooooooooo","oooooooooooooooooooo"],start:[[9,19],[10,19],[8,19],[11,19],[9,18],[10,18]],boss:[9,2]},
  geode:{n:"Geode Chamber",map:["__cccccccccccc_","__cccxxxxxcccc_","__cxxeccucxccc_","__cxcccccccccc_","__cxxxxxxceccc_","ccccccccxcccccc","xxxxccccccxxccc","xccuccccccpcccc","xcecccxxccccccc","xceeccxccccuccx","xcecccccccccxxx","xccccccccccx___","xcccccccccxx___","_xcxxcccccx____","_xxxccccccx____"],start:[[13,7],[13,6],[13,5],[5,11],[6,11],[7,11]]},
  mineshaft:{n:"Amethyst Geode",map:["xxxxxxcccxxxxxx","xxxxcccccccxxxx","xxcccccccJcccxx","xxccJJccccJccxx","xcccccccccccccx","xccccccJccccccx","cccccccccccJccc","cccJcccccccJccc","cccJccccccccccc","xcccccJcJcccccx","xcccccccccJcccx","xxccJccccccccxx","xxcccccccccccxx","xxxxcccccccxxxx","xxxxxcccccxxxxx"],start:[[6,14],[7,14],[8,14],[6,13],[7,13],[8,13]]},
  glitter:{n:"Prisms",map:["ccceeccccuuceee","ccceeccccuuceee","ccccccccccccccc","ccucccppccceccp","ccucccppccceccp","cccccccccccccc^","eeccccccccccccc","eeccccccccccccc","^^cccp^^cccuccc","^^ccccccc^^ccce","^^ccccccc^^ccce","ccucccccccccccc","ccccccccccccccc","ccccccccccccccc","ccccccccccccccc"],start:[[6,14],[7,14],[5,14],[8,14],[6,13],[7,13]]},
  amethystHollow:{n:"Amethyst Hollow",map:["xxxcccccccccccx","xxxcccccccccccx","xxcccccccccuuuc","ppccccccccccuue","ppccccccccccuue","pppcccxxxccceee","ccccccccccccccc","ccccccccccccccc","xxucccccccccccx","xxuuucccccccppp","xxuuucccccccppp","ccccccccccccccc","ccccccccccccccx","ccccccccccccccx","xxxcccccccccxxx"],start:[[6,14],[7,14],[5,14],[8,14],[6,13],[7,13]],boss:[6,0]}
});

/* hand-made height maps (greybox): one digit per tile, 0 = ground. Maps without h get hills and rubble at 1. */
MAPS.woodland.h=["554443221000111", "554443221000111", "444443221000112", "444440000000112", "444440000000112", "111100000000001", "111000000000000", "111100000000000", "111111000000000", "221111000002110", "222201110002110", "433222011101110", "433332220111000", "433332222201111", "444332222221111"];
MAPS.woodland.v=["660000660000000", "066666666665440", "066666666665400", "666606666655400", "666006005555444", "555666000055554", "655555555555554", "555555555550554", "555500555555544", "550555500550444", "550555505540404", "555555445554404", "554554444444444", "044444444444000", "004444444444000"];
MAPS.woodland.d=["002222000000000", "300000000000002", "100000000000022", "000010000000022", "00I110000000000", "000000002200000", "0S0000000000000", "00T000000001000", "000001000000000", "0010I0022001000", "001000020001010", "000000000000010", "000000000000000", "300000000000000", "330000000000000"];
MAPS.brook.h=["222223333333333", "222223333333333", "222223333333333", "220003333333333", "220003333333333", "222000333333333", "222203333333333", "222233000333333", "222232002203333", "222222222000033", "111111111110033", "111111111111112", "111111111111000", "111111111111100", "111111111111110"];
MAPS.brook.v=["121002003202000", "010321000000000", "101010023000000", "032101000001010", "300000300230100", "210101000100030", "003010000000001", "000000110001012", "001200110030323", "000003010111000", "323032003001100", "030000010100000", "300200003000111", "010000012100231", "000010100000001"];
MAPS.brook.d=["000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000070", "000000000000000", "000000000000000", "000000000000000"];
MAPS.clearing.h=["222222221101111", "222222221100111", "222200101100011", "220000111100011", "220000112100011", "200000222000001", "000002200000011", "000022000000011", "000000000000011", "000000000000011", "000000000000111", "000000000000111", "000000000001111", "000000000001111", "000000000001111"];
MAPS.clearing.v=["005050055000550", "005000050050550", "000055000500555", "505555005005550", "005505005005500", "505005550000005", "555555555505555", "555555555555555", "005555005000050", "500550055500000", "555555555550500", "555555555555550", "005550500055550", "005500505550000", "000505505500000"];
MAPS.clearing.d=["000003300003000", "000000300003000", "000000000033000", "000000300030003", "330030030000033", "030330000033330", "000000000000000", "000000000000000", "330000330330000", "033003300033333", "000000000000000", "000000000000000", "000003033300000", "000033030000000", "000030030000000"];
MAPS.heart.h=["00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000"];
MAPS.heart.v=["00055500555555000555", "05555555555555550000", "55666666666666666055", "55660666666666666550", "55666666666666666550", "55666666666606666550", "55666666666666666550", "05606666666666606550", "05666666666666666550", "00666606666666666550", "50666666666666666550", "55666666666666666550", "50666666666660666550", "50660666666666666500", "55666666666666666555", "05566666666666666555", "00560666666666660555", "50055555555555555555", "55055000555555550550", "55000000055500000500"];
MAPS.heart.d=["0008803300000011000m", "08880000000000000000", "88000000000000000100", "80001000000000000000", "00000000000000000000", "00000000000010000000", "00000000000000000000", "30000000000000000000", "30000000000000000003", "33000010000000000003", "03000000000000000003", "00000000000000000003", "01000000000001000003", "01000000000000000033", "00000000000000000000", "30000000000000000000", "33001000000000001008", "03300000000000000088", "00300000000000003880", "00330000000033333800"];
/* Sandstone Desert */
MAPS.dunes.h=["000000000000000", "000000000000000", "001100001111000", "001111001111000", "001122000111000", "001111000111000", "002000000023000", "001100000023000", "000001100111000", "001112222111000", "002223333222000", "002223333222000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.dunes.v=["060000000000000", "660060600060000", "600000006660000", "600000000000000", "000600660030000", "000660060040060", "000060066660060", "000606604660060", "066660605400600", "660060000605000", "600066060060066", "000066066060066", "000006660600660", "000000660000000", "000000600000000"];
MAPS.dunes.d=["000000000000120", "000000000000022", "066111000000001", "060100005555000", "060000005505500", "000000000001100", "000000000001500", "000000000005000", "000005000005000", "000005550000000", "000000000000000", "210000000001100", "211000000011000", "222000000000022", "002000000000020"];
MAPS.dunes.behind='Enemies burst from the sand behind you!';/* Shifting Dunes: two foes come up behind you on turns 2 and 4 */
MAPS.oasis.h=["555555544555555", "555555544555555", "444433333333444", "444333333333344", "444333333333334", "444333344333334", "444333444433344", "333211333333333", "333111333331113", "222111122211112", "222211222221122", "222211222222112", "111100111111001", "111111111111001", "111100111111001"];
MAPS.oasis.v=["000005603505000", "000653000606000", "003010023010000", "065101002301030", "600000300230100", "530101030100035", "006010000000303", "000003000300035", "003200003560326", "000103030600000", "056532006060000", "005301030303010", "000530300000126", "030000035300230", "000010003000300"];
MAPS.oasis.d=["0010000000aa000", "0100C0000j00020", "000000000000002", "000000000000000", "0C0000000000000", "000000000000000", "000000100000000", "a00000000000000", "000000000000000", "000000000000000", "100000000000000", "100000a00000000", "000000000000000", "000000000000000", "00100000000000a"];
MAPS.canyon.h=["333221000112333", "333221000112333", "333331000113333", "333331000113333", "333331000113333", "333221000112333", "000110000001000", "000110000001000", "110000000000001", "111000000000111", "111000000000111", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.sunTemple.h=["112357999753221", "112357999753221", "112357999753221", "112357888753221", "112355777553221", "001333666333110", "000111555111000", "000111444111000", "000000333000000", "000000222000000", "000000111000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
/* Frostveil Reaches */
MAPS.tundra.h=["222221111222222", "222221111222222", "222110000111222", "111000000001111", "111000000001111", "110000000000111", "000000000000000", "000000000000000", "000000000000000", "000001111000000", "000001111000000", "000111222111000", "111222333222111", "111222333222111", "111223333332111"];
MAPS.frozenLake.h=["00044000000000022222", "44442000000000000022", "42222110000000112002", "22222222222222222002", "00222200022000033000", "00222000002000003000", "00222000001000003000", "00112000000000012000", "00112110000000112000", "00112210000000122000", "00112221111111121000", "00111122111111221000", "00111112211112211000", "00000000220022000000", "00000000011220000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000"];
MAPS.frozenLake.v=["00000000000000000000", "00000000000000000000", "00101000000000101000", "00010000000000010000", "00101010023010000000", "00000000000001010000", "00001000000000100000", "00010100000000000000", "00100000000000000000", "00000000000101010000", "00000000000000000000", "00000000000000010000", "00000000000000101000", "00010000010001010000", "00101000000010101000", "00010101010100010000", "00101010101010101000", "00000000000000000000", "00000000000000000000", "00000000000000000000"];
MAPS.frozenLake.d=["00000u00000000000000", "00000000000000000000", "00000000000000000000", "000000000000000t0000", "000000000t0000000000", "0000000000p000000000", "00t00000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "0t00000000000002000t", "00000000000000200000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "20000t00000000000002", "2200000000000000t002", "02000000000000000022", "022000t0000000000000", "00022000000000000000"];
MAPS.agateField.h=["333333333333333", "333333333333333", "334443333333444", "223222333222222", "223222333222222", "112111221111111", "111221111111221", "111221111111221", "000000111000000", "110000000000110", "110000000000110", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.agateSpire.h=["44444444444444444444", "44444444444444444444", "33333344444444433333", "33333344444444433333", "22222333344333333222", "22222222233322222222", "22222222233322222222", "11111111222222111111", "00000011111111100000", "00000011111111100000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000"];
/* Gemstone Caverns */
MAPS.geode.h=["000011001111111", "011101110000001", "013333333333001", "013222222223001", "013211111123001", "012100000012010", "012100000012010", "012100000012110", "012110000112100", "012221111222100", "012222112222100", "011222222222100", "001111100001100", "000000011110000", "000000000000000"];
MAPS.geode.v=["000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
/* the Amethyst Geode: a bowl inside a round geode; its amethyst crystals (J) can be broken, leaving shards (H) that cut */
MAPS.mineshaft.h=["333333222333333", "333322222223333", "332221111122233", "332211111112233", "322111000111223", "321110000011123", "221100000001122", "221100000001122", "221100000001122", "321110000011123", "322111000111223", "332211111112233", "332222222222233", "333322222223333", "333332222233333"];
MAPS.glitter.h=["111111111111111", "111111111111111", "111111111111111", "111112222221111", "111112222221111", "111222333222111", "111223333332111", "111223333332111", "111222333222111", "000111222111000", "000111222111000", "000000111000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.glitter.prisms=1;/* Prisms: light beams between the crystals (beamSet in 16b-terrain3d.js) */
MAPS.amethystHollow.h=["333334444443335", "333334444443335", "223333222222334", "223333222222222", "223333222222222", "222112222222111", "000112221111000", "000112221111000", "000002222000000", "000111000000000", "000111000000000", "000110000000000", "000111000000001", "000111000000001", "000000000000001"];
/* Sobek’s Mire */
MAPS.flats.h=["000001110000001", "000001110000001", "100001110000000", "100000000000000", "100000000000000", "100110000000000", "110000001000001", "110000001000001", "110000000000001", "100000000000000", "100000000000000", "111000000001000", "011111112221000", "000001112221000", "000001222221000"];
MAPS.flats.v=["000000000000000", "000000000000000", "000000000000000", "000000000001010", "000000000000100", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000003010000000", "000002000000000", "000001010000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.flats.d=["000000000653000", "350000000050000", "000000000010000", "304400300010000", "444770000000000", "506000600000611", "005057060000400", "000005000005070", "000011603000000", "537000004604065", "006000000700000", "000000000060371", "000000000005001", "000000000000010", "000000000003010"];
MAPS.road.h=["001111111111110", "111000000000111", "100100000000001", "100110000000001", "100011100000001", "100000100000000", "000000110000001", "000001111100001", "000000001000001", "000000001100001", "000000000111001", "100000000001101", "110000000000111", "011111100111111", "000330000000000"];
MAPS.road.d=["006000000000000", "006030P00000005", "000000460000060", "0P0000000600000", "400000000000000", "506000000000405", "000000000000440", "04000OOOOO05000", "400000000050000", "500000000006600", "0060000000000P0", "000000000000000", "000070040070000", "000000060000000", "000000050000000"];
MAPS.bog.h=["110000000000001", "110000000000001", "000000333221100", "000000223322111", "000000112232221", "000001000122321", "222222222222332", "222222222220233", "222222222220221", "333222222220121", "333322222220121", "433322222222110", "443333333332200", "444333333332200", "444333333332200"];
MAPS.bog.d=["006000000003030", "006030000000000", "000470300006070", "004400000000000", "004770000440030", "006000600044000", "635057060000000", "300005004005006", "030067000050000", "300007000664040", "005506000740000", "004500000000000", "004000000045007", "000004400000000", "340040000003004"];
MAPS.bog.v=["000002303200000", "000001000300000", "000000000000000", "030000000000000", "300000000000000", "210000000000000", "000000000000000", "000000000000000", "000000001000000", "000000010000000", "000000003000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.lair.h=["000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000022", "000000000000021", "000000000002221", "000000000002111", "000000000002111", "000000000002111", "000000000002211", "000000000000111", "000000000000122", "000000000000000", "000000000000000", "000000000000000"];
MAPS.lair.v=["000000000000000", "000000000000000", "000003333333000", "000033333333000", "000033330000000", "003333333000000", "333300333300000", "333300033333030", "303330003330000", "300030003333030", "000033003333330", "000033003333000", "000033333303003", "000033333033003", "000333333333303", "033333333333300", "003333333333300", "000003333330000", "000000000000000", "000000000000000"];
MAPS.lair.d=["000000006600000", "000066000600000", "000h0000000h000", "000lb00000bl060", "000000000000000", "110000000002000", "000055000000201", "000000000000001", "040hh00000hh000", "040000000000200", "050000000005500", "500000000000000", "50010000001006e", "005000000400060", "055000000000000", "000hh00000hh000", "300000000000055", "030110000000000", "003014000000000", "000000006600000"];
/* Volcanic Isle */
MAPS.fields.h=["222220002223333", "222220002223333", "222221000222223", "111111110002222", "111111110002222", "111111111001111", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.volcanoEdge.h=["4455554455444454", "5454444545555554", "5455533333544554", "4453322222554554", "4553222222354454", "4532222222235444", "5432222222235544", "5432222222235544", "5543222222235444", "5553222222235454", "4555322222235554", "5455532223355554", "5445533335555543", "5545555555544543", "5545555555444533", "5444444555555534"];
MAPS.volcanoEdge.v=["0000001111101000", "0000001110000100", "0010000000001001", "0101000000000100", "1110000000001000", "1100000000000101", "1000000000001001", "0100000000000111", "0010000000001011", "0000000000000110", "0010000000001010", "0101000000000010", "1010100000101010", "0101010101010100", "0010101010101000", "0000111010001000"];
/* Volcano Edge: the magma starts at its highest, sinks to show a relic chest, then rises again (magmaTurn) */
MAPS.volcanoEdge.rising=1;
MAPS.ridge.h=["111111111111111", "111111111111111", "111111111111111", "000220000000000", "000220000000000", "000222000000111", "000000000000001", "000000000000001", "001111111111221", "111222222222111", "111222222222111", "222333333333222", "333334444443333", "333334444443333", "333444444444333"];
MAPS.crater.h=["00055555555555550000", "00000555555555500000", "00000555555555000000", "00000555555555000000", "00000055555555000000", "00000334444443000000", "00000334444443000000", "00002333333333220000", "00112222222222221000", "00112222222222221000", "00111111000111111000", "00111110000001111000", "00111110000001111000", "00111111000111111000", "00001111111111110000", "00001111111111110000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000"];
MAPS.crater.v=["00011100111011000000", "00000010100100000000", "01000011010100000000", "01100001110011000000", "00010000011001000100", "00000010101010000000", "00000101010101000010", "00001010101010100000", "00000001010100010000", "00001000101010100000", "00010101000101000000", "00001010000000101010", "00010100000001000010", "01001010000010100000", "01010101010101000010", "01000010101010000000", "01010101010101010010", "01001010101010100110", "01000101010101010010", "00001010101010100010", "00000000011000000010", "00000000110100000100", "00000001111100000110", "00010001100100000000", "00100001100110000000"];
MAPS.crater.d=["000ss000000000010000", "00000000000000110000", "00000000000000000000", "10000l0000000l000000", "1000x0l000000l0x0010", "100000l000000l000011", "110000l0000000000001", "1000s0000000000s0001", "1000s0000000000s0000", "1000s0000000000s0000", "10000000000000000000", "10000000000000000000", "10000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000ss00000ss000001", "000000s00000s0000001", "00000000000000000001", "00000000000000000j01", "00000000000000000001", "00000000000000000000"];
/* Defence fights: one hand-made map per region (town_<region>), in its own terrain. You start along the bottom (TOWN_START)
   unless TOWN_AT gives the map its own deploy tiles; waves come in from the edges furthest from you. All 15x15. */
/* where you deploy, unless TOWN_AT says otherwise */
const TOWN_START=[[6,14],[7,14],[5,14],[8,14],[6,13],[7,13]];
const TOWNS={
  swamp:["_www_wwwwwwwww_","wwnwwwvAAAnnnww","wvnAAAAAnAnnAnw","wAAwwwwwwwwwAnw","AAAwnnnnAnvwAAw","AAnwAnwwAAnwnAw","AAnwAAwnnAnwAAw","nnnwnAwwwwwwAnw","wwnwvAAAAAnnAnw","nwnwwvAnnAAAAvw","nwAAwwwwwwwwwww","_wnAAAnnnnnnnnA","_wwwvnAAAnnAAAA","__wwvnAAAAAA___","_______________"],
  desert:["knnnnnnnnnnnnnk","nnnnnnnQQnnnnnn","nnnQQnnnnnnnQnn","nnnQQnnnnnnnnQn","nQnnnnnnnnnnnQn","nnnnnnnnnnnnnQn","nnnnnnnnnnnnnQn","nQnnnnnnnnnnnnn","nQnnnnnnnnnnnnn","nnnnnnnnnnnnnQn","nnQnnnnnnnnnnnn","nnnQnnnnnnnQnnn","nnnnnQnQnnQnnnn","nnnnnnnnnnnnnnn","knnnnnnnnnnnnnk"],
  forest:["TT......ffffff..______________","T..f.......fff..______________","..ff..ff....fff.._____________","..................____________",".......ff.........____________","................._____________",".f.....y.f....y.______________","....f.......f...______________","y.....f......f._______________","WWf.......y..WW_______________","WWWWWWZZWWWWWWW_______________","WWFFFFBBBFFFFWW_______________","WWFFFFBBBFFFFWW_______________","WWBFBBBBBBBFBWWBBBBBBBBBBBBB__","WWBFFBBBBBFFBWWBBBBBBBBBBBBVB_","WWBFBBBBBBBFBWWBBBBBBBBBBBBBVB","WWBBBBBBBBBBBWWBBBBBBBBBBBBBBB","WWBBBBBBBBBBBFFBBBBBBBBBBBBBBB","WWBBBBBBBBBBBFFBBBBBBBBBBBBBBB","WWBBBBBBBBBBBWWBBBBBBBBBBBBBBB","WWPPBBBBBBBBBWWBBBBBBBBBBBBBBB","WWPPBBBBBBBBBW_BBBBBBBBBBBBBBB","WWWWWWWWWWWWWW__BBBBBBBBBBBBB_","_________________BBBBBBBBBBB__"],
  mountain:["bbbbbbbbbbbbbbb","bbbbbbbbbbbbbbb","bbmbbbbbbbbbmmb","bbbbbRbbbRRbbbb","bbbbbRbbbRRbbbb","llbbbbbbbbbbbbl","bbbbbbmmmbbbbbb","bbbbbbmmmbbbbbb","bbbbbbbbbbbbbbb","RRbbbbbbbbbbbbR","RRbbbbbbbbbbbbR","bbbmmbbbbbbmbbb","bbbbbbbbbbbbbbb","bbbbbbbbbbbbbbb","bbbbbbbbbbbbbbb"],
  snow:["ooooooooooooooo","ooooooooooooooo","ooaoooooooooaao","ooooo^ooo^^oooo","ooooo^ooo^^oooo","ooooooooooooooo","ooooooiiioooooo","ooooooiiioooooo","ooooooooooooooo","^^oooooooooooo^","^^oooooooooooo^","oooaaooooooaooo","ooooooooooooooo","ooooooooooooooo","ooooooooooooooo"],
  cavern:["ccccccccccccccc","ccccccccccccccc","ccecccccccccccu","cccccxcccxxcccc","cccccxcccxxcccc","ppccccccccccccp","cccccceeccccccc","cccccceeccccccc","ccccccccccccccc","xxccccccccccccx","xxccccccccccccx","cccuucccccceccc","ccccccccccccccc","ccccccccccccccc","ccccccccccccccc"]
};
/* Defence maps with their own deploy tiles (start) and a villager to protect (villager: [x, y]; lose if they fall) */
const TOWN_AT={
  swamp:{start:[[0,4],[1,4],[1,5],[0,5],[0,6],[1,6]]},/* Sobek's Mire: deploy on the west bank */
  desert:{start:[[7,7],[6,7],[8,7],[7,6],[7,8],[6,8]]},/* the Ancient Town: in the middle of the ring of ruins */
  forest:{start:[[5,17],[6,17],[7,17],[7,18],[8,18],[9,18]]},/* The Breach: you hold the near side of the broken wall */
};
for(const k in TOWNS)if(BIOMES[k])MAPS['town_'+k]={n:BIOMES[k].townN,map:TOWNS[k],start:TOWN_START,...TOWN_AT[k]};
/* Defence map height maps (made from the old generated ones, so they look the same; edit them with tools/map-editor.html) */
MAPS.town_swamp.h=["000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.town_swamp.v=["000000000000000", "003000000033300", "003000003033030", "000000000000030", "000033330300000", "000003000030300", "003000033030000", "033030000000030", "003000000033000", "303000033000000", "300000000000000", "003000333333330", "000003000330000", "000003000000000", "000000000000000"];
MAPS.town_swamp.d=["000000000000000", "00a000100000a00", "0100000000000a0", "000000000000000", "000000000010000", "000000000000000", "000000700000000", "aa0000700044000", "000010000000004", "a00001000000014", "a00000000660000", "000000000000000", "000010000000000", "000010000000000", "000000000000000"];
MAPS.town_desert.h=["221111111111122", "211111111111112", "111111111111111", "111111111111111", "111111111111111", "111111111111111", "111111111111111", "111111111111111", "111111111111111", "111111111111111", "111111111111111", "111111111111111", "111111111111111", "211111111111112", "221111111111122"];
MAPS.town_forest.h=["000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "111111111111111000000000000000", "111111111111111000000000000000", "111111111111111000000000000000", "111111111111111000000000000000", "111111111111111000000000000000", "441111111111144000000000000000", "444444111233344000000000000000", "444444222444444000000000000000", "444444111444444000000000000000", "400300000003000333333333333300", "400210000012000000000000000030", "400100000001000000000000000003", "400000000000000000000000000003", "400000000000000000000000000003", "400000000000000000000000000003", "400000000000000000000000000003", "400000000000000000000000000003", "400000000000000300000000000033", "400000000000000333000000000330", "000000000000000003333333333300"];
MAPS.town_forest.v=["000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "101002303002000000000000000000", "210301000303000000000000000000", "001010023010000000000000000000", "000101002301000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000"];
MAPS.town_forest.d=["110000001111550000000000000000", "100300000001550000000000000000", "003300330000111000000000000000", "000000000000000000000000000000", "000000033000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000220000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000100", "0000000000000000000o000o000010", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000", "000000000000000000000000000000"];
MAPS.town_forest.siege=1;/* The Breach: enemies batter the gate's barricades until they're in */
/* The Breach's extras: the Blighted Sapphires in the keep's corner are Keep Crystals to defend (lose if one is destroyed); enemies only come in on
   Ashgrass; the side room (x 15-29, y 13-23) stays hidden until one of yours steps on the flagstones in the keep's east wall; its chests hold a
   common relic and a salve */
Object.assign(MAPS.town_forest,{guard:'P',spawnOn:'.',hide:{area:[15,13,29,23],door:[[13,17],[14,17],[13,18],[14,18]]},relicChests:1});
MAPS.town_mountain.h=["334443223444443", "334443223444443", "223333333334332", "112333332333221", "112333332333221", "001222222222110", "112111111222221", "112111111222221", "222221111222222", "222221111222222", "222221111222222", "111111111111111", "000000000000000", "000000000000000", "000000000000000"];
MAPS.town_snow.h=["444444444444333", "444444444444333", "333334333443333", "333334222443333", "333334222443333", "222332111223333", "222221000112332", "222221000112332", "111222111222332", "111111111222222", "111111111222222", "000111111111111", "000000000000000", "000000000000000", "000000000000000"];
MAPS.town_cavern.h=["222222222222222", "222222222222222", "222222222222222", "111112222221112", "111112222221112", "111112222221111", "111111222221111", "111111222221111", "111111111111111", "111111111111111", "111111111111111", "111111111000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.town_cavern.dark=1;/* the Glowing Grotto: dark, lit by your units and the gem crystals (darkFade in 16b-terrain3d.js) */
/* great bridges (Amberwood, Frostveil Reaches): a wide bridge from the far ledge over deep water; two islets only fliers reach */
Object.assign(MAPS,{
  greatBridge:{n:"Great Bridge",map:["..f........y...","....y........f.","f.y.......f....",".....ww..ww...y",".y..www..www...","...wwww==www...","..wwwww==wwww..","wwwwwww==wwwwww","ww.ywww==wwyyww","wwyfwww==wwf.ww","wwwwwww==wwwwww","..wwwww==wwww..","......w==...f..","f..............","..............f"],start:[[7,13],[6,13],[8,13],[7,14],[6,14],[8,14]]},
  /* a walled stone bridge over a frozen river (you can walk the ice too), with buttresses, rocky banks and trees */
  frostCrossing:{n:"Frozen Crossing",map:["foooooooooooooo","ofoooooooooooof","aoooooooooooooo","oo^iiWoooWo^ooo","ooiiiWoooWiiioo","iiiiiWoooWiiiii","iiiiWWoooWWiiii","iiiiiWoooWiiiii","iiiiWWoooWWiiii","iiiiiWoooWiiiii","iiiiiWoooWioo^i","iioo^WoooWooooo","ooooooooooooooa","foooooooooooofo","oofooooooooooof"],start:[[7,13],[6,13],[8,13],[7,14],[6,14],[8,14]]},
  frostBridge:{n:"Frost Bridge",map:["ooaoooooooooooo","oooooooooooooao","aoooooooooaoooo","ooooowooowwoooo","oooowwooowwwooo","ooowww===wwwooo","oowwww===wwwwoo","wwwwww===wwwwww","wwooww===wwooww","wwoaww===wwaoww","wwwwww===wwwwww","oowwww===wwwwoo","oooooo===oooooo","aoooooooooooooo","ooooooooooooooa"],start:[[7,13],[6,13],[8,13],[7,14],[6,14],[8,14]]},
  /* Sobek's Mire, 20x20: a lily-pad pool ringed by mangroves, an island in the middle and a broken boardwalk */
  lilyPool:{n:"Bog Bridge",map:["___=nsssssssssnvn___","__v=sssssssssssnvv__","_vn==ssssssssssvvvn_","vnvs=ssssssssssvvCCv","nvvs====sssssssssnCv","vCCssss==ssssssssnvn","vCnnssss==snnnssssnv","vnnnsssss=nnvnnnssvv","nvnssssssnnvnvnnssvv","vvnssssssnnnvnnnssvn","vvnssssssssnnnssssnv","vnnsss^svvsss=ssssvv","nvnsss^svvsss==ssnvv","vCnsssssssssss=sssvn","vCCsssssssss^s==ssss","vnnnsssssssssss=ssss","nvnnsssssssssss==sss","_vvnvvnnnnnnnnnn=vv_","__nCvvnnnnnnnnnv=v__","___CCnnnnnnnnnvv==__"],start:[[12,17],[11,17],[13,17],[10,18],[11,18],[12,18]]}
});
MAPS.greatBridge.h=["444444444444444", "444444444444444", "444444444444444", "444440044004444", "444400044000444", "444000033000444", "440000033000044", "000000033000000", "002200033002200", "002200033002200", "000000033000000", "330000033000033", "333333033333233", "333333333333333", "333333333333333"];
MAPS.greatBridge.v=["550555555550555", "555505555555505", "050555555505555", "555551055305550", "505500055230555", "555101000100555", "553010000000355", "000003000101012", "004000000230023", "000003000300400", "323232000030000", "552101000101055", "555555000555055", "055555555555555", "555555555555550"];
MAPS.greatBridge.d=["000000000000000", "000000000000000", "001000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000100000001100", "001000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.frostCrossing.h=["222222222222222", "222222222222222", "222222222222222", "222002222222222", "220002222200022", "000002222200000", "000002222200000", "000002222200000", "000002222200000", "000002222200000", "000002222202220", "002222222222222", "222222222222222", "222222222222222", "222222222222222"];
MAPS.frostBridge.h=["444444444444444", "444444444444444", "444444444444444", "444440444004444", "444400444000444", "444000333000444", "440000333000044", "000000333000000", "002200333002200", "002200333002200", "000000333000000", "330000333000033", "333333333333333", "333333333333333", "333333333333333"];
/* placeholder maps (Dec 2026), one more battle map (<region>2) and one more Defence map (<region>Def2, you start in the middle) per region,
   to be redesigned in the map editor */
Object.assign(MAPS,{
  swamp2:{n:"Sunken Causeway",map:["nnAnAAAnAnAAvnn","nvAAnssnAnnAAAn","vvAAAsssAAvAAAA","AAnnAssnAAnnAvA","AAwwnAAAAAwwnnA","AAAwAAvvnAwwAAA","nnAAAnvvnAAAAnn","AvnAAAnAAAnAvAn","AssAAAAAnssAAAA","ssAAnnAnssssAnA","nvAnwwAnnssnnvA","nnAAwwnAAnnnAnA","AAnvvnnnAAAAAAA","AAvnAAnnnAAAnnn","AAAAAnnnnnAAnvn"],start:[[6,14],[7,14],[8,14],[6,13],[7,13],[8,13]]},
  swampDef2:{n:"Defence 2",map:["AAAAAAsssAAAAAA","sssnvAsssAssssA","sssssAAAAAsssss","AsssssssssssssA","AAnsvnvvnvvssvA","AAAsnnnnnnnssAA","AnAsvnnnnnvsAAs","AsAsvnnnnnvsAss","AAAsnnnnnnnsAss","AAnnvnnnnnvsAAs","AAAnvnvvnvvssAA","AsAAsssssssssss","AssAssAAAAsswwA","AsssssAsnAvswwA","AAAAAAAAAAAsAAA"],start:[[7,7],[6,7],[8,7],[7,6],[7,8],[6,8]]},
  forest2:{n:"Ashen Glade",map:["ff.............","f..............","...............","...............","...............","...............","...............","...............","...............","f..............","f..............",".............._",".............__","............___","............___"],start:[[6,14],[7,14],[8,14],[6,13],[7,13],[8,13]]},
  forestDef2:{n:"Defence 2",map:["...............",".ww.^..s....ww.",".ww.........ww.","...............","....f.ff.ff..^.","...............","....f.....f....",".s..f.....f..s.","...............","....f.....f....","....f.ff.ff....","...............",".ww.........ww.",".ww....s..^.ww.","..............."],start:[[7,7],[6,7],[8,7],[7,6],[7,8],[6,8]]},
  mountain2:{n:"Ember Steps",map:["bbmbbbbbbbbbmbb","bbbbbmmbbbbbbbb","bmbbmmmmbbmbbbb","bbbbbmmbbbbbbRb","bbllbbbbbbllbbb","bbllbbmmbbllbbb","bbbbbbmmbbbbbbb","bRbbbbbbbbbbmbb","bbbbmbbbbmmbbbb","bbbbbbbbmmmmbbb","bmbbllbbbmmbbmb","bbbbllbbbbbbbbb","bbbbbbbbbbbRbbb","bbmbbbbbbbbbbbb","bbbbbbbbbbbbbmb"],start:[[6,14],[7,14],[8,14],[6,13],[7,13],[8,13]]},
  mountainDef2:{n:"Defence 2",map:["bbbblllbbbbbbbbb__","bbblllbbbbbblllll_","bllllbbbbbbllbbbbb","bllllbbbbbblbbbbbb","blbbbbbbbbbbbbbbbb","blbbbbbbbbbbbblbbb","bbbbbbbbbbbbbblbbb","bbbbbbbbbbbbbbblbb","bbbbbbbbbbbbbbllbb","blbbbbbbbbbbllllbb","blllbbbbbbbllllbbb","bbbllbblbbblllbbbb","lbbbllllbbbllbbbbb","lllbbbbbbblllbbbb_","___llbbbbbblbbbb__","____llbbbbbbbbbb__"],start:[[8,7],[7,7],[9,7],[8,6],[8,8],[7,8]]},
  desert2:{n:"Dune Sea",map:["nnknnnnnnnnnknn","nnnnnzznnnnnnnn","nknnzzzznnknnnn","nnnnnzznnnnnnCn","nnwwnnnnnnwwnnn","nnwwnnkknnwwnnn","nnnnnnkknnnnnVn","nCnnnnnnnnnnknn","nnnnknnnnzznnnn","nnnnnnnnzzzznnn","nknnwwnnnzznnkn","nnnnwwnnnnnVnnn","nnnVnnnnnnnCnnn","nnknnnnnnnnnnnn","nnnnnnnnnnnnnkn"],start:[[6,14],[7,14],[8,14],[6,13],[7,13],[8,13]]},
  desertDef2:{n:"Defence 2",map:["nnnnnnnnnnnnnnn","nwwnCnnznnnnwwn","nwwnnnnnnnnnwwn","nnnnnnnnnnnnnnn","nnnnknkknkknnCn","nnnnnnnnnnnnnnn","nnnnknnnnnknnnn","nznnknnnnnknnzn","nnnnnnnnnnnnnnn","nnnnknnnnnknnnn","nnnnknkknkknnnn","nnnnnnnnnnnnnnn","nwwnnnnnnnnnwwn","nwwnnnnznnCnwwn","nnnnnnnnnnnnnnn"],start:[[7,7],[6,7],[8,7],[7,6],[7,8],[6,8]]},
  snow2:{n:"Avalanche",map:["oooooooooooooooooooo","oooooooooooooooooooo","ooooaoooooooooaooooo","oooooooooooooooooooo","oooaooooooooaooooooo","ooooooooooooooo^oooo","ooooiiooooooiioooooo","ooooiiooaaooiioooooo","ooooooooaaoooooooooo","ooo^ooooooooooaooooo","ooooooaooooooooooooo","oooooooooooooooooooo","oooaooiioooooooaoooo","ooooooiioooooooooooo","ooooooooooooo^oooooo","ooooaooooooooooooooo","oooooooooooooooaoooo","oooooooooooooooooooo","oooooooooooooooooooo","oooooooooooooooooooo"],start:[[16,16],[16,15],[17,15],[16,14],[15,15],[17,14]]},
  snowDef2:{n:"Defence 2",map:["ooooooooooooooo","oiio^oooooooiio","oiioooooooooiio","ooooooooooooooo","ooooaoaaoaaoo^o","ooooooooooooooo","ooooaoooooaoooo","ooooaoooooaoooo","ooooooooooooooo","ooooaoooooaoooo","ooooaoaaoaaoooo","ooooooooooooooo","oiioooooooooiio","oiiooooooo^oiio","ooooooooooooooo"],start:[[7,7],[6,7],[8,7],[7,6],[7,8],[6,8]]},
  cavern2:{n:"Crystal Gallery",map:["ccecccccccccecc","cccccppcccccccc","ceccppppccecccc","cccccppcccccc^c","ccxxccccccxxccc","ccxxcceeccxxccc","cccccceeccccccc","c^ccccccccccecc","cccceccccppcccc","ccccccccppppccc","ceccxxcccppccec","ccccxxccccccccc","ccccccccccc^ccc","ccecccccccccccc","cccccccccccccec"],start:[[6,14],[7,14],[8,14],[6,13],[7,13],[8,13]]},
  cavernDef2:{n:"Defence 2",map:["ccccccccccccccc","cxxc^ccpccccxxc","cxxcccccccccxxc","ccccccccccccccc","cccceceeceecc^c","ccccccccccccccc","ccccecccccecccc","cpcceccccceccpc","ccccccccccccccc","ccccecccccecccc","cccceceeceecccc","ccccccccccccccc","cxxcccccccccxxc","cxxccccpcc^cxxc","ccccccccccccccc"],start:[[7,7],[6,7],[8,7],[7,6],[7,8],[6,8]]}
});
MAPS.swamp2.h=["222222222222222", "222222222222222", "222222222222222", "222222222222222", "111111111111111", "111111111111111", "111111111111111", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.swamp2.d=["000000000000000", "010000300000000", "110000460000000", "000000300000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000050000", "000000004664000", "000000000740000", "000000000000000", "000110000000000", "000000000000000", "000000000000000"];
MAPS.swamp2.v=["300000000000003", "000000030300000", "000000000000000", "000300030003000", "000030000030300", "000100000000000", "300000003000003", "000000000000000", "000000003000000", "000003030000030", "300032003000300", "030001000303030", "003000300000000", "000300030000030", "000000303000303"];
MAPS.swampDef2.h=["000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000001111100000", "000001111100000", "000001111100000", "000001111100000", "000001111100000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.swampDef2.d=["000000000055500", "030000040000000", "300000000000300", "306006636606600", "006000000006000", "060000000053600", "066000V00000000", "000000000000070", "006600000000006", "000000000005500", "500000000000500", "500600000063600", "500600000530000", "050000060000000", "055000000000000"];
MAPS.swampDef2.v=["000000000000000", "000600000000000", "000000000000000", "000000000000000", "000000000000000", "000003030300000", "000000000000000", "000006030300000", "000000003560000", "000306030600000", "000505006000000", "000000000000000", "000000000000120", "000000005000230", "000000000000000"];
MAPS.forest2.h=["000000000000555", "022222222000025", "022333222000045", "022333322002245", "022222220002344", "022220000002233", "002220000001113", "002220000000113", "000000000000013", "000000000000011", "000000110000001", "101111111000011", "111111222000011", "514413332222011", "555444433333011"];
MAPS.forest2.v=["005555555555555", "066666666555555", "566666666555555", "566666666555555", "566666665555555", "566665555555555", "556665555555555", "556665555555555", "555555555555555", "055555555555555", "055555555555555", "555555555555550", "555555555555500", "555555555555000", "555555555555000"];
MAPS.forest2.d=["550000000000000", "500000000000004", "000000800000044", "000000880000040", "000000000dd0004", "000000000dd0004", "000003008800000", "000033000800000", "000330000000000", "500000000000000", "508800000000000", "000000000000400", "000000000004400", "000000000004000", "044400000004000"];
MAPS.forestDef2.h=["000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000001111100000", "000001111100000", "000001111100000", "000001111100000", "000001111100000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.forestDef2.d=["000000000000000", "000000040000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000070", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000060000000", "000000000000000"];
MAPS.mountain2.h=["222222222222222", "222222222222222", "222222222222222", "222222222222222", "111111111111111", "111111111111111", "111111111111111", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.mountainDef2.h=["333322220000000000", "333222200000000000", "222222200000000000", "222222200000000000", "222222000000000000", "222000122220000000", "000000222220000000", "000001222220000000", "000001222220000000", "000001122220000000", "000000111000000000", "000000000000000110", "000000000000001111", "000000000000001110", "000000000000011100", "000000000000011100"];
MAPS.mountainDef2.v=["000000000101010100", "000000100010000000", "100001011100000101", "100000111110001000", "100110001100010101", "101110011010100011", "010100010100010001", "110010101010100011", "100101010101010010", "101010101010000001", "100000000100000000", "001000101010001000", "000000000100000110", "000010100000001100", "000000000110001100", "000000000010001000"];
MAPS.mountainDef2.d=["y0000000y000000000", "0000000y0000000000", "000000000000000000", "000000000000000000", "000000000000000000", "000000000000000000", "000000000000000B00", "000000000000000000", "000000000000000000", "00y000000000000000", "000000000000000000", "000000000000000B00", "000000000000000000", "00000000000000B000", "000000000000000000", "000000B00000000000"];
MAPS.desert2.h=["222222222222222", "222222222222222", "222222222222222", "222222222222222", "111111111111111", "111111111111111", "111111111111111", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.desertDef2.h=["000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000001111100000", "000001111100000", "000001111100000", "000001111100000", "000001111100000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.snow2.h=["66540000000000000000", "60540000000000000000", "66540222222222222000", "66540222222222222000", "61500222222222222000", "65440222222002222000", "65410111111100011000", "65410111111110100000", "65440111111111001000", "66500000000000000000", "06440000000000000000", "66440000000000000000", "60400000000000000000", "65440000000000000000", "65400000000000000000", "65400000000000000000", "64400000000000000000", "04400000000000000000", "15400000000000000000", "65400000000000000000"];
MAPS.snow2.avalanche=5;/* the Avalanche map: an avalanche buries it column by column from the left, starting at x 4, the first column below the raised slope (avalancheTurn) */
MAPS.snow2.v=["00000000000000000000", "00000000000000000000", "00100010101010001000", "00010100010101010000", "00101000001000101000", "00010100010101000000", "00100010101030101000", "00010101000100010000", "00101010001010101000", "00000101010101010000", "00101000101000101000", "00010101010000010000", "00101032101000101000", "00010101010101010000", "00101010101010101000", "00010101010101010000", "00101010101010101000", "00000000000000000000", "00000000000000000000", "00000000000000000000"];
MAPS.snowDef2.h=["000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000001111100000", "000001111100000", "000001111100000", "000001111100000", "000001111100000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.cavern2.h=["222222222222222", "222222222222222", "222222222222222", "222222222222222", "111111111111111", "111111111111111", "111111111111111", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
for(const k of['clearing','bog','canyon','tundra','ridge','cavern2'])MAPS[k].sleepers=1;/* sleepers: one battle map per region has a sleeping cluster */
MAPS.cavernDef2.h=["000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000001111100000", "000001111100000", "000001111100000", "000001111100000", "000001111100000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000"];
MAPS.lilyPool.h=["11111000000000111111", "11110000000000011111", "11122000000000011111", "11103000000000011111", "11103333000000000111", "11100003300000000111", "11110000330333000011", "11110000033333330011", "11100000033343330011", "11100000033333330011", "11100000000333000011", "11100000000003000011", "11100000000003300111", "11100000000000300011", "11100000000000330000", "11110000000000030000", "11110000000000032000", "11111111111111112111", "11111111111111102111", "11111111111111002111"];
MAPS.lilyPool.v=["00000000000000000000", "00000000000000000000", "00100000000000000000", "03000000000000000000", "30000000000000000200", "00000000000000000001", "00300000000030000010", "00000000000101230000", "00100000023030300000", "00000000030000000003", "00300000000000000010", "03200000000000000000", "30000000000000000000", "00000000000000000000", "00000000000000000000", "01230000000000000000", "00000000000000000000", "00000066666666660000", "00300066666666600000", "00000666666666000000"];
MAPS.lilyPool.d=["00000005065303000000", "00003034005000500000", "00000046000007000000", "00040030000060000000", "00070000000430004000", "00000060000060500000", "00005706000000003000", "00000500400000000000", "00006760300000003000", "00000700400000000600", "00030640074000050000", "00003410116030036000", "00007014117500030000", "00000706645000005500", "00004440006310000400", "00006657303006005006", "00000704454706000057", "00000000000000000000", "00000000000000000000", "00000000000000000000"];
MAPS.heartCore.h=["00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000"];
MAPS.heartCore.v=["00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000", "00000000000000000000"];
MAPS.road.v=["000000000000000", "210000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "000000000000000", "300000003000003", "010000003000000", "000000003000000"];
MAPS.heartHall.h=["00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000"];
MAPS.heartHall.v=["00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000", "00000000000000000"];
/* ADJ: adjectives for generated names */
const ADJ=['Howling','Silent','Broken','Ashen','Bitter','Hollow','Moonlit','Drowned'];
/* the tiles joined to the deploy tiles by walkable ground (breakable walls, trees and barricades count as a way through; heights don't), so
   enemies never start in a walled-off corner of a big map */
function joined(m){const H=m.map.length,W=m.map[0].length,ok=(x,y)=>{const c=m.map[y][x],t=TER[c];return t&&!t.v&&(t.c<99||'XTVJMZ'.includes(c))&&!decorBlocksIn(m.map,m.d,x,y)};
  const seen=new Set(),q=m.start.filter(([x,y])=>m.map[y]&&ok(x,y)).map(([x,y])=>[x,y]);q.forEach(([x,y])=>seen.add(x+','+y));
  while(q.length){const[x,y]=q.shift();for(const[dx,dy]of DIRS){const a=x+dx,b=y+dy,k=a+','+b;if(a<0||b<0||a>=W||b>=H||seen.has(k)||!ok(a,b))continue;seen.add(k);q.push([a,b])}}
  return seen}
function spawnTiles(m){const J=joined(m);
  const out=[];for(let y=0;y<m.map.length;y++)for(let x=0;x<m.map[0].length;x++){const t=TER[m.map[y][x]];if(t.c>=99||decorBlocksIn(m.map,m.d,x,y)||!J.has(x+','+y)||m.spawnOn&&m.map[y][x]!==m.spawnOn)continue;const d=Math.min(...m.start.map(([sx,sy])=>Math.abs(sx-x)+Math.abs(sy-y)));if(d>=6)out.push({x,y,d})}
  return shuffle(out);
}
/* a Cracked Wall object on every X tile: 20 HP, Def 3, anyone can attack it. Team 'o': it never acts or counters, gives no EXP */
function wallUnits(map){const out=[];map.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='X'&&c!=='T'&&c!=='V'&&c!=='J'&&c!=='M'&&c!=='Z')return;const u=foe(c==='T'?'GreatTree':c==='V'?'Vase':c==='J'?'AmethystCrystal':c==='M'?'WardCrystal':c==='Z'?'Barricade':'CrackedWall',1,x,y);u.id='wall'+x+'_'+y;u.team='o';u.wall=1;u.mov=0;out.push(u)}));return out}
/* a broken Cracked Wall turns its tile to Rubble (called by render) */
/* ---- the Volcano Edge (maps with rising:1) ----
   The fight starts with the magma at its highest: it fills the crater and laps over the low rim (every tile joined to the pool
   that is no higher than MAGMA_MAX). From turn 2 it sinks a level a turn until the crater is empty on turn MAGMA_MAX+1 (turn 5), showing a
   gold chest on the crater floor with a relic inside (the ramp down is on the deploy side). MAGMA_WINDOW turns later the magma rises
   again, a level a turn, back to the top, burying the chest. Anyone the rising magma reaches is thrown clear to the nearest safe
   tile and takes 4 damage (magma-walkers don't mind). */
const MAGMA_MAX=4,MAGMA_WINDOW=3;
const MAGMA_LOW=MAGMA_MAX+1;/* the turn the crater empties (5); MAGMA_WINDOW turns later (8) it starts to refill */
function magmaLevel(t){if(t<MAGMA_LOW)return MAGMA_MAX-(t-1);if(t<MAGMA_LOW+MAGMA_WINDOW)return -1;return Math.min(MAGMA_MAX,t-MAGMA_LOW-MAGMA_WINDOW)}
/* the map with the magma at level L: the original pool plus every tile joined to it no higher than L (none at all below 0). It never
   reaches the deploy tiles (safe: [[x,y]...]) */
function magmaMap(orig,h,L,safe){const lava=new Set(),q=[],sf=new Set((safe||[]).map(([x,y])=>key(x,y)));
  if(L>=0)orig.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='l'){lava.add(key(x,y));q.push([x,y])}}));
  while(q.length){const[x,y]=q.pop();for(const[dx,dy]of DIRS){const X=x+dx,Y=y+dy,c=(orig[Y]||'')[X],t=c&&TER[c];if(!t||t.v||t.c>=99&&c!=='l'||lava.has(key(X,Y))||sf.has(key(X,Y))||+h[Y][X]>L)continue;lava.add(key(X,Y));q.push([X,Y])}}
  return orig.map((r,y)=>[...r].map((c,x)=>lava.has(key(x,y))?'l':c==='l'?'b':c).join(''))}
/* the relic chest: on the pool tile nearest the pool's middle */
function magmaChest(orig){const ls=[];orig.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='l')ls.push([x,y])}));if(!ls.length)return null;
  const cx=ls.reduce((a,p)=>a+p[0],0)/ls.length,cy=ls.reduce((a,p)=>a+p[1],0)/ls.length;return ls.reduce((a,p)=>Math.hypot(p[0]-cx,p[1]-cy)<Math.hypot(a[0]-cx,a[1]-cy)?p:a)}
function magmaTurn(){if(!BATTLE.rising)return;const t=state.turn;if(t<2)return;const L=magmaLevel(t),was=magmaLevel(t-1);if(L===was)return;
  MAP=magmaMap(BATTLE.orig,BATTLE.h,L,BATTLE.magmaSafe);BATTLE.map=MAP;
  const taken=new Set(state.units.filter(u=>u.hp>0).map(u=>key(u.x,u.y)));
  for(const u of state.units)if(u.hp>0&&!u.wall&&ter(u.x,u.y).k==='lava'&&!CLS[u.cls].lava){taken.delete(key(u.x,u.y));const p=freeNear(u.x,u.y,taken,u);u.x=p.x;u.y=p.y;taken.add(key(p.x,p.y));const d=Math.min(4,u.hp-1);if(d>0){u.hp-=d;pop(u,'-'+d,'dmg')}}
  const c=BATTLE.chest,got=c&&chestOpened(...c);
  if(L<was){sfx('earth');toast(L<0?(got?'The magma drains from the crater':'The magma drains away. A gold chest lies on the crater floor!'):`The magma sinks (level ${L})`)}
  else{sfx('fire');toast(L===0&&!got?'The magma is coming back. Get to the chest!':L===0?'The magma rises again':`The magma rises (level ${L})`)}
  buildBoard();render()}
/* ---- avalanche (maps with avalanche:N, the Avalanche map) ----
   From turn AV_START, at the start of each player phase the next column from the left is buried in boulders, starting at column N-1
   (the first column below the raised slope; avalanche:1 starts at the left edge), one column a turn, until only AV_LEFT columns are left.
   Anyone in the column is thrown clear to the nearest free tile and takes AV_DMG (never lethal). Next turn's column is marked red. */
const AV_START=3,AV_LEFT=3,AV_DMG=4;
const avRow=()=>state.turn-AV_START;/* how many turns the avalanche has been coming down (-1: next turn) */
const avCol=i=>(BATTLE.avalanche||1)-1+i;/* the column buried on step i */
const avLast=()=>MW-1-AV_LEFT;
function avalancheTurn(){if(!BATTLE.avalanche)return;const i=avRow(),x=avCol(i);
  if(i===-1){toast('The mountain rumbles. The avalanche comes down next turn, from the left (marked red)');return}
  if(i<0||x>avLast())return;
  for(let y=0;y<MH;y++){const t=TER[MAP[y][x]];if(t&&!t.v)setTile(x,y,'^')}BATTLE.map=MAP;
  const taken=new Set(state.units.filter(u=>u.hp>0).map(u=>key(u.x,u.y)));
  for(const u of state.units)if(u.hp>0&&!u.wall&&u.x===x){taken.delete(key(u.x,u.y));const p=freeNear(u.x,u.y,taken,u);u.x=p.x;u.y=p.y;taken.add(key(p.x,p.y));const d=Math.min(AV_DMG,u.hp-1);if(d>0){u.hp-=d;pop(u,'-'+d,'dmg')}}
  shake();sfx('earth');buildBoard();render();
  for(let y=1;y<MH;y+=4){const p=tileTop(x,y,vhOf(x,y));fxPlay(FX.avalanche,p.x,p.y+TH/2,{k:2})}
  toast(x<avLast()?`The avalanche buries column ${x+1} of ${MW}`:'The avalanche stops. It has buried all but the last columns')}
const setTile=(x,y,c)=>{MAP[y]=MAP[y].slice(0,x)+c+MAP[y].slice(x+1);const D=BATTLE&&BATTLE.d;if(D&&D[y])D[y]=D[y].slice(0,x)+'0'+D[y].slice(x+1)};/* the tile's item goes with what was there */
/* Thin Ice (I): when a unit stops on it, it cracks (E); once nobody stands on the cracked ice, it gives way to open water (w) for good.
   Passing over it mid-move doesn't crack it. Checked on every render, like breakWalls. */
function thinIce(){if(!state||!MAP||!MAP.some(r=>/[IE]/.test(r)))return;let ch=0,msg='';
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const c=MAP[y][x];if(c!=='I'&&c!=='E')continue;const on=state.units.some(u=>u.hp>0&&cellsOf(u.x,u.y,u.sz||1).some(([a,b])=>a===x&&b===y));
    if(c==='I'&&on){setTile(x,y,'E');ch=1;msg='The ice cracks under them!'}else if(c==='E'&&!on){setTile(x,y,'w');ch=1;msg='The cracked ice gives way'}}
  if(ch){BATTLE.map=MAP;sfx('broke');toast(msg);buildBoard()}}
function breakWalls(){if(!state||!BATTLE||!BATTLE.walls)return;let hit=0;
  MAP.forEach((r,y)=>[...r].forEach((c,x)=>{if((c==='X'||c==='T'||c==='V'||c==='J'||c==='M'||c==='Z')&&!state.units.some(u=>u.wall&&u.hp>0&&u.x===x&&u.y===y)){if(c==='T')fellTree(x,y);else if(c==='Z'){setTile(x,y,besideGround(x,y));hit=1}else if(c==='V')breakVase(x,y);else if(c==='J')shatterCrystal(x,y);else if(c==='M')breakWard(x,y);else{setTile(x,y,'m');hit=1}}}));
  if(hit){BATTLE.map=MAP;sfx('broke');buildBoard()}}
/* a broken vase (V): its tile becomes the ground beside it with the shards on it, and it drops 10 gold */
/* the ground a broken barricade leaves: the commonest walkable tile beside it (ties: below, above, right, left), else the map's commonest ground */
function besideGround(x,y){const n={};let best=null;for(const[dx,dy]of[[0,1],[0,-1],[1,0],[-1,0]]){const c=(MAP[y+dy]||'')[x+dx],t=TER[c];if(!t||t.c>=99||t.v||c==='L')continue;n[c]=(n[c]||0)+1;if(!best||n[c]>n[best])best=c}
  if(best)return best;const m={};MAP.forEach(r=>[...r].forEach(c=>{const t=TER[c];if(t&&t.c===1&&!t.v)m[c]=(m[c]||0)+1}));return Object.keys(m).sort((a,b)=>m[b]-m[a])[0]||'.'}
function breakVase(x,y){const g=besideGround(x,y);
  setTile(x,y,g);const D=BATTLE.d=BATTLE.d||MAP.map(r=>'0'.repeat(r.length));D[y]=D[y].slice(0,x)+ITEM_CODES[DECOR_ITEMS.findIndex(i=>i[0]==='vase-shards')]+D[y].slice(x+1);
  state.gold=(state.gold||0)+10;
  BATTLE.map=MAP;sfx('broke');buildBoard();notify('Vase broken','10 gold, added to the spoils.',art('props/vase-shards'))}
/* Levers (N): a unit next to one can Pull Lever (its action). Every bridge on the map (wooden = and stone B) collapses into water;
   anyone standing on one is thrown to the nearest dry tile and takes BRIDGE_DMG (never lethal). The lever stays down (O). Enemies don't pull. */
const BRIDGE_DMG=5;
const leverNear=u=>u&&u.team==='p'&&DIRS.some(([dx,dy])=>(MAP[u.y+dy]||'')[u.x+dx]==='N');
function pullLever(u){const[dx,dy]=DIRS.find(([dx,dy])=>(MAP[u.y+dy]||'')[u.x+dx]==='N');setTile(u.x+dx,u.y+dy,'O');
  const fell=new Set();for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(MAP[y][x]==='='||MAP[y][x]==='B'){setTile(x,y,'w');fell.add(key(x,y))}BATTLE.map=MAP;
  const taken=new Set(state.units.filter(o=>o.hp>0).map(o=>key(o.x,o.y)));
  for(const o of state.units)if(o.hp>0&&!o.wall&&fell.has(key(o.x,o.y))&&!CLS[o.cls].fly){taken.delete(key(o.x,o.y));const p=freeNear(o.x,o.y,taken,o);o.x=p.x;o.y=p.y;taken.add(key(p.x,p.y));const dd=Math.min(BRIDGE_DMG,o.hp-1);if(dd>0){o.hp-=dd;pop(o,'-'+dd,'dmg')}}
  sfx('earth');shake();buildBoard();toast(fell.size?'The lever drops the bridge into the water!':'The lever clanks, but nothing happens')}
/* Ward Crystals (M): breakable walls (14 HP) that ward every enemy within WARD_RANGE tiles of a standing one: +WARD_POW Str/Mag and
   +WARD_DEF Def/Res, shown as 'Ward Crystal' in the forecast and a red glow on warded enemies. Breaking a crystal lifts its ward. */
const WARD_POW=2,WARD_DEF=2,WARD_RANGE=5;
const warded=u=>u&&u.team==='e'&&!u.wall&&!!state&&state.units.some(w=>w.cls==='WardCrystal'&&w.hp>0&&man(w,u)<=WARD_RANGE);
function breakWard(x,y){const n={};MAP.forEach(r=>[...r].forEach(c=>{const t=TER[c];if(t&&t.c===1&&!t.v)n[c]=(n[c]||0)+1}));setTile(x,y,Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||'.');
  BATTLE.map=MAP;sfx('broke');buildBoard();toast(state.units.some(w=>w.cls==='WardCrystal'&&w.hp>0)?'A Ward Crystal shatters: its ward is lifted':'The last Ward Crystal shatters: the enemy loses its ward')}
/* an Amethyst Crystal (J) that breaks leaves Amethyst Shards (H): anyone standing on them at the start of their side's turn takes SHARD_DMG */
const SHARD_DMG=3;
function shatterCrystal(x,y){setTile(x,y,'H');const D=BATTLE.d=BATTLE.d||MAP.map(r=>'0'.repeat(r.length));D[y]=D[y].slice(0,x)+ITEM_CODES[DECOR_ITEMS.findIndex(i=>i[3]==='shard')]+D[y].slice(x+1);
  BATTLE.map=MAP;sfx('broke');buildBoard();toast('The crystal shatters. Its shards cut anyone who stands on them')}
function shardTick(team){for(const u of state.units)if(u.team===team&&u.hp>0&&!u.wall&&TER[MAP[u.y][u.x]]&&TER[MAP[u.y][u.x]].shards){const d=Math.min(SHARD_DMG,u.hp-1);if(d>0){u.hp-=d;pop(u,'-'+d+' shards','dmg')}}}
/* which way a felled tree falls: the side with the most water (then mud, magma or void) in the next 4 tiles; ties go towards you (down the map) */
const FALL_LEN=2,TREE_DMG=10;
function fallDir(x,y){let best=[0,1],bs=-1;for(const[dx,dy]of[[0,1],[1,0],[-1,0],[0,-1]]){let s=0,wet=0;
    for(let i=1;i<=FALL_LEN;i++){const t=TER[(MAP[y+dy*i]||'')[x+dx*i]];if(!t)break;if(['water','mud','lava'].includes(t.k)||t.v){s++;wet=1}else if(t.c>=99)break;else if(wet){s+=2;break}/* reaches the far bank: a real crossing */}
    if(s>bs){bs=s;best=[dx,dy]}}
  return best}
/* a Great Tree comes down: it falls away from whoever felled it (the unit acting when it broke; with no one, e.g. a burn, toward the most water).
   Its tile becomes ground with a stump on it, up to FALL_LEN tiles beyond become a Fallen Log (over water at the stump's height, so you can walk
   across). Every foe of the feller where it lands takes TREE_DMG (it can kill). The tree tips over, dust, a shake, then the board redraws */
function fellerOf(){return phase==='enemy'?acting:(sel&&byId(sel))||(lastActor&&byId(lastActor))||null}
function fellDir(x,y,f){if(!f||f.wall)return fallDir(x,y);const ax=x-f.x,ay=y-f.y;if(!ax&&!ay)return fallDir(x,y);
  return Math.abs(ax)>=Math.abs(ay)?[Math.sign(ax),0]:[0,Math.sign(ay)]}
function fellTree(x,y){const f=fellerOf(),[dx,dy]=fellDir(x,y,f),H=HM,h0=H[y][x],gk=(MAP[y].replace(/[TL]/g,'')[0])||'.',cells=[];
  setTile(x,y,TER[gk]&&TER[gk].c<99?gk:'.');(BATTLE.stumps=BATTLE.stumps||[]).push(key(x,y));/* drawn as a stump (no effect on play) */
  for(let i=1;i<=FALL_LEN;i++){const cx=x+dx*i,cy=y+dy*i,t=TER[(MAP[cy]||'')[cx]];if(!t||t.v||(t.c>=99&&!['water','mud','lava'].includes(t.k)))break;
    const wet=t.c>=99;setTile(cx,cy,'L');if(wet)H[cy][cx]=Math.max(H[cy][cx],h0-(i>2?1:0));cells.push([cx,cy])}
  BATTLE.map=MAP;BATTLE.h=H.map(r=>r.join(''));
  let kill=0;for(const u of state.units)if(u.hp>0&&!u.wall&&(!f||hostile(u,f))&&cells.some(([a,b])=>a===u.x&&b===u.y)){const d=Math.min(TREE_DMG,u.hp);u.hp-=d;pop(u,'-'+d,'crit');if(u.hp<=0)kill=1}
  sfx('earth');toast('The Great Tree comes crashing down!');
  const pr=boardEl.querySelector(`.prop[data-k="${key(x,y)}"]`),right=dx>0||dy<0;
  if(pr){pr.style.transformOrigin='50% 92%';pr.animate([{rotate:'0deg'},{rotate:(right?78:-78)+'deg'}],{duration:D(560),easing:'cubic-bezier(.55,0,1,.45)',fill:'forwards'})}
  setTimeout(()=>{shake();for(const[cx,cy]of cells){const p=tileTop(cx,cy,vhOf(cx,cy));fxPlay(FX.smoke,p.x,p.y+TH/2,{k:1.6})}if(kill)state.units=state.units.filter(o=>o.hp>0);buildBoard();render();if(kill)checkEnd()},D(560))}
function actBiome(){const a=run&&run.act||1;if(a>=3)return BIOMES.heart;
  return BIOMES[run&&run.biomes&&run.biomes[a-1]]||BIOMES.forest}
/* bosses lumber: they move, but only a couple of tiles a turn */
/* BOSS_MOV: max tiles a boss moves per turn */
const BOSS_MOV=2;
/* ACT2_UP: Act 2 monsters (not bosses, who scale on their own) are a little stronger: extra levels, HP, and Str/Mag for whichever they use */
const ACT2_UP={lv:2,hp:4,atk:2,def:1};/* act 2 monsters (incl. reinforcements) sit clearly above act 1's last floors */
function act2Up(u){if((run&&run.act||1)!==2)return u;u.maxhp+=ACT2_UP.hp;u.hp=u.maxhp;if(u.str)u.str+=ACT2_UP.atk;if(u.mag)u.mag+=ACT2_UP.atk;u.def+=ACT2_UP.def;return u}
function genBattle(n,kind){
  const act=run&&run.act||1,B=actBiome(),bossFight=kind==='boss',elite=kind==='elite',town=!bossFight&&!elite&&MAPS['town_'+B.id]&&!!(run&&run.def);/* set from the node (nodeDef in 18-node-map.js) */
  const opts=bossFight?[B.bossMap]:town?['town_'+B.id,...(B.townMaps||[])]:B.maps,fresh=opts.filter(k=>!run||k!==run.lastMap);/* townMaps: more Defence maps for the region */
  const mk=pick(fresh.length?fresh:opts);if(run)run.lastMap=mk;/* never the same map as the fight before */let m=MAPS[mk];
  /* every rock and item stays where the map put it; the swamp's water is deep mud instead. d is copied: items are cleared from it as tiles change in battle */
  m={...m,d:m.d&&m.d.slice()};/* Black Water stays water on swamp maps too (it used to become Deep Mud there); paint Deep Mud (D) for mud */
  /* difficulty climbs with the floor and the act: act 1 floor 1 is Lv 1, act 1 floor 9 is Lv 6, act 2 starts at Lv 7 */
  const fl=flScale(run&&run.n),diff=(act-1)*10+fl,lvBase=1+Math.floor(diff*.6)+(A(1)?1:0)+(A(4)?1:0);
  const pool=(elite?B.elitePool:B.pool).filter(p=>act>=2||fl>=(p[2]||1)),tot=pool.reduce((a,p)=>a+p[1],0);
  const roll=()=>{let r=rand()*tot;for(const[c,w]of pool){if((r-=w)<0)return c}return pool[0][0]};
  const count=bossFight?(B.id==='heart'?0:act>=2?5:4):town?Math.min(4,Math.max(3,1+Math.floor(fl/4)+(act-1))):Math.min(7,Math.max(3,2+Math.floor(fl/3)+(act-1)*2+(elite?1:0)+(A(4)?1:0)+((run&&run.n||1)>=6&&act<=2?1:0)))/* one more foe from floor 6 of acts 1 and 2 *//* at least 3 foes on the field from the first fight (a Defence fight's start at the map edges) */,list=elite?[B.elitePool[0][0]]:[];
  while(list.length<count){const c=roll();list.push(c);if(c==='Wolf'&&list.length<count&&rand()<.6)list.push('Wolf')}
  const bossName=B.boss.name,turns=town?ri(5,6):0;
  const goal=bossFight?'boss':town?'defend':'rout';
    if(m.rising){const ch=magmaChest(m.map),d=(m.d||m.map.map(r=>'0'.repeat(r.length))).slice();if(ch)d[ch[1]]=d[ch[1]].slice(0,ch[0])+ITEM_CODES[DECOR_ITEMS.findIndex(i=>i[0]==='chest-gold')]+d[ch[1]].slice(ch[0]+1);
      m={...m,orig:m.map,map:magmaMap(m.map,m.h,MAGMA_MAX,m.start),d,chest:ch}}/* starts at its highest, with the relic chest under it */
  const def={mapId:mk,siege:!!m.siege,magmaSafe:m.rising?m.start:undefined,guards:m.guard?m.map.join('').split(m.guard).length-1:0,hide:m.hide,relicChests:!!m.relicChests,biome:B.id,rising:!!m.rising,avalanche:m.avalanche?+m.avalanche:0,dark:!!m.dark,prisms:!!m.prisms,sleepers:!!m.sleepers,orig:m.orig,chest:m.chest,villager:town&&!!m.villager,walls:m.map.some(r=>r.includes('X')||r.includes('T')||r.includes('V')||r.includes('J')||r.includes('M')||r.includes('Z')),title:bossFight?(B.boss&&B.boss.name||'Boss Battle'):town?'Defence':elite?'Elite Battle':'Battle',/* no map names in titles; bosses go by their own name */goal,turns,map:m.map,h:m.h,v:m.v,d:m.d,start:m.start,gifts:{},
    intro:bossFight&&B.boss.intro?B.boss.intro:bossFight?`${bossName} waits for you in the ${m.n}. Defeat it to clear ${theN(B)}.`:town?`Crystallised beasts are closing on the ${m.n.toLowerCase()}. Hold them off for ${turns} turns`+(m.villager?', and keep the villager alive.':'.'):elite?`A pack led by something old and strong holds the ${m.n.toLowerCase()}. Rout them all.`:''};/* ordinary fights: no intro line, the goal says it */
  /* drops: 12% of enemies carry gear (at most one weapon a battle, and never a weapon the squad already has); of the rest, 10% carry a salve */
  def.foes=()=>{const H=m.map.length,Wd=m.map[0].length,edge=t=>t.x<=1||t.x>=Wd-2||t.y<=1||t.y>=H-2;/* a Defence fight's first foes come in from the edges, not from inside the fort */
    const tiles=town?spawnTiles(m).filter(edge):spawnTiles(m),out=[];let wDrop=0;
    list.forEach((c,i)=>{const lv=Math.max(1,lvBase+(rand()<.3?1:0)-(c==='Wolf'?1:0)+(elite?2:0)+(act===2?ACT2_UP.lv:0)),u=mkMon(c,lv),t=tiles[i%tiles.length];u.x=t.x;u.y=t.y;
      act2Up(u);
      if(elite&&i===0){u.name='Elder '+u.name;u.boss=true;u.elder=true;const eb=A(2)?2:1;ST.forEach(k=>{if(k==='hp'){u.maxhp+=6*eb;u.hp+=6*eb}else u[k]+=2*eb});u.skill=u.skill||pick(['wrath','steadfast','swiftstrike','bulwark'])}
      if(rand()<.12){const k=pick(['claymore','steelHatchet','steelSpear','yewGreatbow','javelin','javelin','throwingAxe','throwingAxe','throwingKnives','leatherArmour','wardingCloak','travellersBoots'].filter(k=>!isWpn(k)||!wDrop&&!squadHas(k)));if(isWpn(k))wDrop=1;u.items.push({k,u:IT[k].uses,d:true})}else if(rand()<.1)u.items.push({k:'salve',u:IT.salve.uses,d:true});/* salves have their own roll: 10% of the enemies that carry nothing else */out.push(u)});
    if(bossFight){let[bx,by]=MAPS[mk].boss||[6,3];/* the map's boss:[x,y] is where the boss stands */
      const b=B.boss,up=[10,3,3,3,2,2,3,3].map((v,i)=>v*(act-1)+(A(2)?[8,2,2,1,1,0,2,2][i]:0));
      const bsz=b.sz||2,fits=(x,y)=>cellsOf(x,y,bsz).every(([cx,cy])=>cy>=0&&cx>=0&&cy<m.map.length&&cx<m.map[0].length&&TER[m.map[cy][cx]].c<99);
      for(const[dx,dy]of[[0,0],[-1,0],[0,-1],[-1,-1],[1,0],[0,1]])if(fits(bx+dx,by+dy)){bx+=dx;by+=dy;break}
      const bu=boss({id:'boss',name:bossName,cls:b.cls,lv:6+6*(act-1),mov:b.mov!=null?b.mov:BOSS_MOV,x:bx,y:by,s:b.s.map((v,i)=>v+up[i]),items:b.items,skill:b.skill,look:{}});bu.sz=bsz;
      if(b.bars){bu.bars=b.bars;bu.maxhp=bu.hp=Math.ceil(bu.hp*2/b.bars)*b.bars}/* health bars: double HP split into equal bars */
      if(b.hp)bu.maxhp=bu.hp=b.hp+(A(2)?16:0);/* a set HP (the Crystal Heart: 200 at Normal, the same Ascension 2 bonus as before) */
      const bc=new Set(cellsOf(bx,by,bsz).map(c=>key(...c))),tk=new Set([...bc,...out.map(u=>key(u.x,u.y))]);
      for(const u of out)if(bc.has(key(u.x,u.y))){let t=null;for(const s of spawnTiles(m))if(!tk.has(key(s.x,s.y))){t=s;break}if(t){u.x=t.x;u.y=t.y;tk.add(key(t.x,t.y))}}
      out.push(bu);
      /* the Crystal Heart's two crystals (the act 1 and act 2 bosses' colours), about 3 tiles out to its west and east (back in the room,
         either side of it), each guarded by a Gem Sentinel that holds its ground beside it; two more Sentinels roam and go for the squad */
      if(b.crystals){const cx=bx+(bsz-1)/2,cy=by+(bsz-1)/2,c=[];for(let y=0;y<m.map.length;y++)for(let x=0;x<m.map[0].length;x++){const d=Math.max(Math.abs(x-cx),Math.abs(y-cy));if(d>=2.5&&d<=3.5&&TER[m.map[y][x]].c<99&&!tk.has(key(x,y)))c.push({x,y,a:Math.atan2(y-cy,x-cx)})}
        const gems=[...new Set((run&&run.biomes||['forest','desert']).slice(0,2).map(b=>BOSS_GEM[b]).filter(Boolean))];while(gems.length<2)gems.push(HEART_CRYSTALS.find(g=>!gems.includes(g)));
        gems.forEach((k,i)=>{const want=i?-Math.PI/8:-Math.PI*7/8;/* y runs down the map: just behind due west / due east */let best=null,bd=9;for(const t of c){const d=Math.abs(Math.atan2(Math.sin(t.a-want),Math.cos(t.a-want)));if(d<bd&&!tk.has(key(t.x,t.y))){bd=d;best=t}}
          if(!best)return;const u=mkMon(k,1);u.x=best.x;u.y=best.y;u.crystal=1;tk.add(key(best.x,best.y));out.push(u);
          const g=[[0,1],[i?1:-1,0],[i?-1:1,0],[0,-1]].map(([dx,dy])=>({x:best.x+dx,y:best.y+dy})).find(p=>m.map[p.y]&&TER[m.map[p.y][p.x]]&&TER[m.map[p.y][p.x]].c<99&&!tk.has(key(p.x,p.y)));
          if(g){const s=mkMon('GemSentinel',lvBase+(act>=2?ACT2_UP.lv:0));s.x=g.x;s.y=g.y;s.hold=true;tk.add(key(g.x,g.y));out.push(s)}});
        /* the two roaming Sentinels: in front of the Heart (south-west and south-east), free to hunt the squad */
        for(const want of[Math.PI*3/4,Math.PI/4]){let best=null,bd=9;for(const t of c){const d=Math.abs(Math.atan2(Math.sin(t.a-want),Math.cos(t.a-want)));if(d<bd&&!tk.has(key(t.x,t.y))){bd=d;best=t}}
          if(best){const s=mkMon('GemSentinel',lvBase+(act>=2?ACT2_UP.lv:0));s.x=best.x;s.y=best.y;tk.add(key(best.x,best.y));out.push(s)}}}
    }
    if(A(5))out.forEach(u=>{if(!u.skill)u.skill=pick(['wrath','steadfast','swiftstrike','bulwark','focus'])});
    out.push(...wallUnits(m.map));
    if(m.guard)m.map.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!==m.guard)return;const u=foe('KeepCrystal',1,x,y);u.id='guard'+x+'_'+y;u.team='g';u.wall=1;u.guard=1;u.mov=0;out.push(u)}));
    if(town&&m.villager){const v=foe('Villager',1,...m.villager);v.id='villager';v.team='g';v.villager=1;out.push(v)}
    return out};
  /* reinforcements are plain data so they survive a save: {turn:[{c,lv,x,y,ifBoss}]} */
  const W={};
  /* defence maps: waves come in from 3 entry points on the map's edges (corners and the middle of each side), only those at least
     6 tiles from every deploy tile: from the top and sides when you start at the bottom, from all round when you start in the middle */
  if(town){const J=joined(m),H=m.map.length,Wd=m.map[0].length,mx=Math.floor(Wd/2),my=Math.floor(H/2),far=([x,y])=>Math.min(...m.start.map(([sx,sy])=>Math.abs(sx-x)+Math.abs(sy-y)))>=6;
    const anchors=[[0,0],[mx,0],[Wd-1,0],[0,my],[Wd-1,my],[0,H-1],[mx,H-1],[Wd-1,H-1]].filter(far);
    const zones=shuffle(anchors.map(([ax,ay])=>{const z=[];for(let y=0;y<H;y++)for(let x=0;x<Wd;x++)if((x<=1||x>=Wd-2||y<=1||y>=H-2)&&Math.abs(x-ax)+Math.abs(y-ay)<=2&&TER[m.map[y][x]].c<99&&!decorBlocksIn(m.map,m.d,x,y)&&J.has(x+','+y)&&(!m.spawnOn||m.map[y][x]===m.spawnOn)&&far([x,y]))z.push({x,y});return shuffle(z)}).filter(z=>z.length)).slice(0,3);
    const used=zones.map(()=>0);let e=0;
    for(let t=2;t<=turns;t++)W[t]=Array.from({length:1+(t%2)+(act>=2?1:0)},()=>{const i=(e++)%zones.length,z=zones[i];return{c:roll(),lv:Math.max(1,lvBase-1+(act===2?ACT2_UP.lv:0)),...z[(used[i]++)%z.length]}})}
  /* ambush maps (m.behind): on turns 2 and 4, two foes burst up from the bottom three rows of the map, behind where you deploy */
  if(m.behind&&!town&&!bossFight){const J=joined(m),H=m.map.length,ts=[];for(let y=H-3;y<H;y++)for(let x=0;x<m.map[0].length;x++){const t=TER[m.map[y][x]];
      if(t&&t.c<99&&!t.v&&!decorBlocksIn(m.map,m.d,x,y)&&J.has(x+','+y)&&Math.min(...m.start.map(([sx,sy])=>Math.abs(sx-x)+Math.abs(sy-y)))>=3)ts.push({x,y})}
    const sh=shuffle(ts);if(sh.length)for(const t of[2,4])W[t]=[0,1].map(i=>({c:roll(),lv:Math.max(1,lvBase-1+(act===2?ACT2_UP.lv:0)),...sh[(t+i)%sh.length]}));def.waveTxt=m.behind}
  /* summoning bosses: two more every other turn. summon:'*' picks from the region's pool */
  if(bossFight&&B.boss.summon){const sc=()=>B.boss.summon==='*'?roll():B.boss.summon;for(const t of(B.id==='heart'?[3,5,7]:[3,5,7,9])){const sx=Math.round(m.map[0].length*.6),sy=Math.round(m.map.length*.3);W[t]=[{c:sc(),lv:lvBase+(act===2?ACT2_UP.lv:0),x:sx,y:sy,ifBoss:1},{c:sc(),lv:lvBase+(act===2?ACT2_UP.lv:0),x:sx,y:sy,ifBoss:1}]};def.summonTxt=B.boss.summonTxt}
  if(Object.keys(W).length)def.waves=W;
  return def;
}

texStyle.textContent+=`.tile.boulder::before{inset:0;background:url(${boulderArt()}) 0 0/100% 100%}`;

/* PNG art (art/<key>.png, see art() in 03-art.js) */
function bioTile2(k){return art('tiles/'+k)}
function mudArt(){return art('tiles/mud')}
texStyle.textContent+=`.t-mud{background:url(${mudArt()}) 0 0/100% 100%}`;
function boulderArt(){return art('props/moss-rock')}/* regions without their own boulder art (only the desert, which has none placed) */
