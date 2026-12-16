/* Region terrain tiles, region monsters and the BIOMES table */
/* ================= REGIONS =================
   Each act takes place in one region (picked from the run's seed). A region sets its maps, monster pool, boss,
   terrain rule and music. Map letters for region terrain: s ankle-deep water (−1 Move next turn) · n sand · v mangrove roots · y cursed thicket · b basalt · l magma. */
/* fields: see the TERRAIN key in 01-data.js */
Object.assign(TER,{
  's':{n:'Ankle-deep Water',k:'shallow',c:1,av:0,df:0,slow:true},'n':{n:'Sand',k:'sand',c:1,av:0,df:0},'v':{n:'Mangrove Roots',k:'mangrove',c:2,av:10,df:1,slow:true},
  'y':{n:'Cursed Thicket',k:'curse',c:2,av:10,df:1},'b':{n:'Basalt',k:'basalt',c:1,av:0,df:0},'l':{n:'Magma',k:'lava',c:99,av:0,df:0}
});
texStyle.textContent+=['shallow','mangrove','sand','curse','basalt','lava'].map(k=>`.t-${k}{background:url(${bioTile(k)}) 0 0/100% 100%}`).join('');

/* ---- monsters ---- */
/* the Swamp Ooze's slap: magic (its mud is blight-soaked), so it hits Res */
IT.oozeSlap={n:'Mud Slap',t:'art',kind:'claw',mt:6,hit:80,crit:0,r:[1,1],uses:99,mag:true,key:'slam'};
IT.slam={n:'Slam',t:'heavy',kind:'claw',mt:7,hit:75,crit:0,r:[1,1],uses:99,key:'slam'};
IT.bite={n:'Bite',t:'heavy',kind:'claw',mt:9,hit:75,crit:10,r:[1,1],uses:99,key:'bite'};
IT.antlers={n:'Antlers',t:'pole',kind:'claw',mt:6,hit:85,crit:5,r:[1,1],uses:99,key:'antlers'};
IT.mallet={n:'Mallet',t:'heavy',kind:'claw',mt:6,hit:85,crit:0,r:[1,1],uses:99,key:'mallet'};
IT.armClaws={n:'Claws',t:'heavy',kind:'claw',mt:6,hit:80,crit:0,r:[1,1],uses:99,key:'fangs'};
IT.pincers={n:'Pincers',t:'blade',kind:'claw',mt:5,hit:90,crit:5,r:[1,1],uses:99,key:'fangs'};
IT.hooves={n:'Hooves',t:'blade',kind:'claw',mt:5,hit:90,crit:0,r:[1,1],uses:99,key:'hooves'};
/* the Crystal Heart's attacks: Eye Beam (a laser from its eye, art/fx/laser-beam.png) at range, Crystal Spikes on anyone standing next to it */
IT.shatter={n:'Eye Beam',t:'art',kind:'talisman',el:'crystal',mt:6,hit:85,crit:0,r:[2,6],uses:99,mag:true,key:'shatter',beam:true};
IT.crystalSpikes={n:'Crystal Spikes',t:'art',kind:'talisman',el:'crystal',mt:8,hit:90,crit:0,r:[1,1],uses:99,mag:true,key:'shatter'};
IT.magmaBreath={n:'Magma Breath',t:'art',kind:'talisman',el:'fire',mt:9,hit:80,crit:0,r:[1,2],uses:99,mag:true,key:'magmaBreath'};
SKILLS.venom={n:'Venom',cost:15,d:'On a hit, poisons the target: it loses 2 HP at the start of each of its turns for 3 turns (never below 1 HP).'};
/* fields: see the CLASSES key in 01-data.js */
Object.assign(CLS,{
  MudMonster:{n:'Swamp Ooze',w:['art'],body:'mud',mov:4,wade:true},Krondis:{n:'Alligator',w:['heavy'],body:'gator',mov:4,wade:true},
  BlightedStag:{n:'Blighted Stag',w:['pole'],body:'beast',mov:6},
  BoulderGolem:{n:'Magma Golem',w:['heavy'],body:'golem',mov:4},MagmaSprite:{n:'Magma Sprite',w:['art'],body:'flame',mov:5,lava:true},MagmaDragon:{n:'Magma Dragon',w:['art','heavy'],body:'dragon',mov:0,lava:true},
  HellHound:{n:'Hell Hound',w:['blade'],body:'beast',mov:6,lava:true},
  CrystalHeart:{n:'Crystal Heart',w:['art'],body:'crystal',mov:0},
  /* the Heart's own creatures (Act 3) */
  GemSentinel:{n:'Gem Sentinel',w:['heavy'],body:'sentinel',mov:3},
  /* Sobek's Mire */
  Lamia:{n:'Lamia',w:['art'],body:'serpent',mov:5,wade:true},
  BogLurker:{n:'Blighted Croc',w:['blade'],body:'gator',mov:4,wade:true},BlightedTreant:{n:'Blighted Treant',w:['heavy'],body:'golem',mov:3}
});
/* fields: see the ENEMY STATS key in 01-data.js (b/g order: HP, Str, Mag, Skl, Spd, Lck, Def, Res) */
Object.assign(FOE,{
  Lamia:{b:[18,0,5,4,4,1,3,4],g:[.35,0,.5,.35,.35,.35,.35,.35],items:['poisonSpit']},
  MudMonster:{b:[23,0,6,2,1,0,5,0],g:[.35,0,.5,.35,.35,.25,.35,0],items:['oozeSlap']},
  BlightedStag:{b:[17,6,0,5,8,2,2,2],g:[.5,.35,0,.4,.35,.35,.35,.35],items:['antlers']},
  BoulderGolem:{b:[24,7,0,2,1,0,10,0],g:[.5,.5,0,.35,.35,0,.35,0],items:['slam']},
  MagmaSprite:{b:[14,0,4,5,7,2,1,4],g:[.3,0,.6,.35,.35,.35,.35,.45],items:['fireSigil']},
  HellHound:{b:[16,6,0,4,7,1,2,1],g:[.35,.55,0,.35,.35,.35,.35,.35],items:['fangs']},
  GemSentinel:{b:[24,7,0,3,2,0,9,2],g:[.45,.45,0,.45,.45,.35,.45,.45],items:['slam']},
  BogLurker:{b:[18,6,0,4,5,1,4,0],g:[.35,.5,0,.35,.35,.35,.35,.35],items:['fangs']},
  BlightedTreant:{b:[24,6,6,3,1,0,6,3],g:[.4,.5,.5,.35,.35,.25,.6,.35],items:['slam']}
});
/* biomeIds: the regions a run can draw (the Heart is always Act 3) */
const biomeIds=()=>Object.keys(BIOMES).filter(b=>b!=='heart');
/* REGIONS: n = name, noThe = don't say 'the', bg = map-screen background colour, d = description, tip = [id, title, help text],
   maps = battle map ids (in MAPS), bossMap = the boss's map, town = [ground, cover] letters for Defence fights, townN = the Defence map's name,
   pool / elitePool = enemies as [class id, weight, first floor it can appear on (default 1)]: weight is the relative chance of being picked,
     and in Act 2 every floor limit is ignored. An elite fight is led by an Elder of the first elitePool entry.
   boss: name, cls (class id), mov, s = stats in stat order [HP, Str, Mag, Skl, Spd, Lck, Def, Res], items, skill, summon, look (sprite colours). */
const BIOMES={
  swamp:{n:'Sobek’s Mire',noThe:1,bg:'#22362c',d:'Mangrove roots and ankle-deep water. Lurkers and lamias hunt the shallows; the sand banks are solid ground.',
    tip:['swamp','Ankle-deep water','A unit that starts its turn in the water or the mangrove roots has 1 less Move. Sand is solid ground. Fliers and swamp creatures ignore this.'],
    maps:['flats','road','bog','lilyPool','swamp2'],bossMap:'lair',pool:[['BogLurker',3],['Lamia',3,2],['MudMonster',2,4]],elitePool:[['MudMonster',3],['Lamia',2],['BogLurker',2]],
    boss:{name:'Krondis',cls:'Krondis',mov:4,s:[40,13,10,5,5,2,10,5],items:['bite'],skill:'wrath'}},
  forest:{n:'Amberwood',noThe:1,bg:'#26302a',d:'Autumn woods and open meadows, bright on the surface, but the blight has crept in. The deer here have gone wrong, wolves hunt in packs, and the trees themselves are waking up.',
    tip:['woods','Cursed thickets','Cursed thickets give +10 Avoid and +1 Def, but cost 2 Move to enter. Stags are fast: keep your back line covered.'],
    maps:['woodland','brook','clearing','greatBridge','forest2'],bossMap:'heart',pool:[['Wolf',2],['BlightedStag',3],['BlightedTreant',3]],elitePool:[['BlightedTreant',3],['BlightedStag',3],['Wolf',2]],
    boss:{name:'The Hollow Bear',cls:'HollowBear',mov:4,s:[38,13,0,6,5,3,8,7],items:['slam'],skill:'wrath'}},
  mountain:{n:'Volcanic Isle',bg:'#3a2420',d:'Basalt slopes cut by rivers of magma. Hell hounds run the slopes, golems block the passes, and magma sprites float over the lava.',
    tip:['lava','Magma','Magma can’t be crossed on foot. Fliers and fire creatures move over it freely.'],
    maps:['fields','volcanoEdge','ridge','mountain2'],bossMap:'crater',pool:[['HellHound',4],['MagmaSprite',2,2],['BoulderGolem',3,3]],elitePool:[['BoulderGolem',3],['HellHound',2],['MagmaSprite',2]],
    boss:{name:'The Magma Dragon',cls:'MagmaDragon',sz:3,s:[42,12,10,6,4,2,10,9],items:['magmaBreath'],skill:'steadfast'}},
  /* Act 3, the end of every run: not in the region draw (biomeIds). Its monsters are the Heart's own crystal creatures */
  heart:{n:'The Heart of the Blight',noThe:1,bg:'#3a1018',d:'Scorched ground split by veins of glowing gem. Every crystal in these lands grew from what waits here.',
    tip:['heart','The Crystal Heart','Two Blight Crystals, in the colours of the bosses you’ve beaten, each give the Heart +3 Def and +3 Res until they’re shattered, and a Gem Sentinel guards each one. The Heart never moves, but it strikes from 2 to 6 tiles away. Get next to it: it can’t hit what’s beside it. On even turns it hurls a Crystal Storm at your toughest unit and everyone next to them, so spread out.'],
    maps:['heartHall'],bossMap:'heartCore',pool:[['GemSentinel',2]],elitePool:[['GemSentinel',3]],
    boss:{name:'The Crystal Heart',cls:'CrystalHeart',crystals:1,hp:200,sz:3,mov:0,s:[56,0,8,8,0,0,8,11],items:['shatter','crystalSpikes'],skill:'focus',bars:3,intro:'The Crystal Heart beats at the centre of the chamber, and every crystal in these lands beats with it. Shatter it to end the blight.'}}
};

/* PNG art (art/<key>.png, see art() in 03-art.js) */
function bioTile(k){return art('tiles/'+k)}

/* the Blight Crystals: floating crystals round the Crystal Heart, one in each boss's colour (two in the fight: see BOSS_GEM).
   They don't move or attack; each one standing gives the Heart +3 Def and +3 Res. 20 HP, tough (Def 6, Res 6) */
const HEART_CRYSTALS=['CrystalRed','CrystalBlue','CrystalOrange','CrystalGold','CrystalPurple','CrystalTeal'];
for(const c of HEART_CRYSTALS){CLS[c]={n:'Blight Crystal',w:[],body:'crystal',mov:0};FOE[c]={b:[20,0,0,0,0,0,6,6],g:[0,0,0,0,0,0,0,0],items:[]}}
/* the Blight Crystals still standing: each gives the Heart +3 Def and +3 Res */
const crystalsUp=()=>typeof state==='undefined'?0:state.units.filter(o=>o.crystal&&o.hp>0).length;
/* each region's boss gem: the Heart's two crystals are the colours of the act 1 and act 2 bosses */
const BOSS_GEM={swamp:'CrystalTeal',forest:'CrystalOrange',mountain:'CrystalRed',desert:'CrystalGold',snow:'CrystalBlue',cavern:'CrystalPurple'};
