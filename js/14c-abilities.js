/* Character abilities: each named character has a signature kit, a passive and 3 abilities (docs/CHARACTERS.md).
   Spells cost MP (full at the start of each fight, +2 at the start of each of your turns); physical skills have a
   cooldown in turns. Ability damage is a multiple of the unit's normal attack power (Str or Mag + weapon Mt, with
   height, effectiveness and relics), and the target's Def or Res is taken off afterwards. Single-target abilities can be countered (ABIL_COUNTER, on as a test); abilities' hit is adjusted by ABIL_HIT.
   So far the 9 starting-roster characters have kits; the rest still have a random personal skill. */

/* ---- statuses ----
   u.st = {key:{n,by}}. 'end' statuses count down at the end of the unit's own phase (so a Root put on an enemy
   during your turn lasts through its next phase); 'start' ones count down at the start of it (so a Guard you put
   up lasts through the enemy's next phase). */
const STATUS={
  burn:{n:'Burn',tick:'end',bad:1,d:'Takes 2 damage at the start of each of its turns. Standing in water puts it out.'},
  chill:{n:'Slow',tick:'end',bad:1,d:'−2 Move.'},
  root:{n:'Root',tick:'end',bad:1,d:'Can’t move, but can still act.'},
  stun:{n:'Stun',tick:'end',bad:1,d:'Skips its next turn.'},
  blind:{n:'Blind',tick:'end',bad:1,d:'−20 Hit.'},
  weak:{n:'Weak',tick:'end',bad:1,d:'Deals 30% less damage.'},
  sunder:{n:'Sundered',tick:'end',bad:1,d:'−3 Def.'},
  challenged:{n:'Challenged',tick:'end',bad:1,d:'Must attack whoever challenged it, if it can reach them.'},
  guard:{n:'Guard',tick:'start',d:'Takes 30% less damage.'},
  smoke:{n:'Smoke',tick:'start',d:'+30 Avoid.'},
  rally:{n:'Rallied',tick:'start',d:'+2 Str and +2 Def.'},
  cover:{n:'Covered',tick:'start',d:'Attacks on this unit hit its protector instead, if they can.'},
  steady:{n:'Steady',tick:'start',d:'Can’t be pushed.'},
  shell:{n:'Shell',tick:'start',d:'+2 Def and +2 Res.'},
  halo:{n:'Halo',tick:'start',d:'The next time they would fall this fight, they get back up with half their HP and the halo is gone.'},
  boon:{n:'Spirit Boon',tick:'start',d:'+2 to its attack (Str or Mag) and +2 Def.'},
  quickened:{n:'Quickened',tick:'start',d:'+1 Move and +1 Spd.'},
  gemGuard:{n:'Gem Guard',tick:'start',d:'+1 Def and +1 Res.'},
  cowed:{n:'Cowed',tick:'end',bad:1,d:'−1 Str, Mag, Def and Res.'},
  shieldUp:{n:'Counter Stance',tick:'start',d:'Counterattacks deal 1.3×.'},
  valour:{n:'Valour',tick:'start',d:'Deals 20% more damage.'},
  anthem:{n:'Anthem',tick:'start',d:'Deals 30% more damage and +10 Hit.'},
  iceShield:{n:'Ice Shield',tick:'start',d:'+3 Def.'},
  regen:{n:'Regen',tick:'start',d:'Regains 3 HP at the start of each of its turns.'},
  screech:{n:'Deafened',tick:'end',bad:1,d:'−2 Str and −2 Mag.'}
};
const hasSt=(u,k)=>!!(u&&u.st&&u.st[k]&&u.st[k].n>0);
/* status immunities: Rook (Slippery) can't be Rooted; bosses can't be turned to Stone */
function stImmune(u,k){if(!u)return false;if(u.wall)return true;if(k==='root'&&has(u,'slippery'))return true;if(k==='stone')return!!u.boss;return false}
function addSt(u,k,n,by){if(stImmune(u,k))return;if(by&&k==='burn'&&has(by,'emberHeart'))n++;if(k==='blind'&&u.team==='p'&&R('Tinted_glasses')&&--n<=0)return;if(!u.st)u.st={};const o=u.st[k];u.st[k]={n:Math.max(n,o?o.n:0),by:by?by.id:(o&&o.by)};if(k==='stun'&&u.team==='p')u.acted=true}
function tickSt(team,when){for(const u of state.units)if(u.team===team&&u.st){for(const k in u.st)if(STATUS[k]&&STATUS[k].tick===when){u.st[k].n--;if(u.st[k].n<=0)delete u.st[k]}}}
/* at the start of a team's phase: burns hurt (but don't kill), water puts them out */
function burnTick(team){for(const u of state.units)if(u.team===team&&hasSt(u,'burn')&&u.hp>0){if(['water','shallow'].includes(ter(u.x,u.y).k)){delete u.st.burn;pop(u,'Doused','heal');continue}const d=Math.min(2,u.hp-1);if(d>0){u.hp-=d;pop(u,'Burn -'+d,'crit')}}}
const stList=u=>Object.keys(u.st||{}).filter(k=>hasSt(u,k)&&STATUS[k]);

/* ---- kit passives (they become the character's personal skill) ---- */
Object.assign(SKILLS,{
  clearShot:{n:'Clear Shot',kit:1,d:'Ignores cover: the target gets no Avoid or Def from the terrain it stands on.'},
  ironBody:{n:'Iron Body',kit:1,d:'Can’t be pushed or pulled.'},
  outlander:{n:'Outlander',kit:1,d:'+1 Skl and +1 Spd while no ally is next to him.'},
  siphon:{n:'Siphon',kit:1,d:'Her dark spells heal her for 25% of the damage they deal.'},
  attunement:{n:'Attunement',kit:1,d:'A spell of a different element from her last one costs 2 less MP.'},
  plate:{n:'Plate',kit:1,d:'Physical hits deal 2 less damage to him; −1 Jump.'},
  lastLight:{n:'Last Light',kit:1,d:'Her heals restore 50% more on allies below half HP.'},
  slippery:{n:'Slippery',kit:1,d:'Can move through enemy tiles, and can’t be Rooted.'},
  heroic:{n:'Heroic',kit:1,d:'+2 damage while next to an ally.'},
  twinFangs:{n:'Twin Fangs',kit:1,d:'His first strike in a fight is two strikes in a row.'},
  /* Raptor's own skill pool (SKILL_POOL): learnable, not personal */
  swiftStriker:{n:'Swift Striker',d:'+1 Spd for each adjacent enemy, and doubles when 3+ Spd faster than the target (instead of 4).'},
  ambush:{n:'Ambush from the Reeds',d:'In shallow water, mud or mangroves: +20 Avoid, and +3 damage when attacking from there.'},
  beginnersLuck:{n:'Beginner’s Luck',kit:1,d:'+10 Crit and +10 Avoid while at full HP.'},
  audience:{n:'Audience',kit:1,d:'Allies within 2 tiles of him get +10 Hit.'},
  coldSnap:{n:'Cold Snap',kit:1,d:'His ice sigil attacks also Slow the target.'},
  charger:{n:'Charger',kit:1,d:'+2 damage when he attacks after moving 3 or more tiles.'},
  outrider:{n:'Outrider',kit:1,d:'+1 Move, and ignores zone of control.'},
  iaido:{n:'Iaido',kit:1,d:'+10 Crit on the first strike of a fight he starts.'},
  emberHeart:{n:'Ember Heart',kit:1,d:'His fire attacks have a 30% chance to Burn, and Burn he causes lasts 1 turn longer.'},
  lightWard:{n:'Light Ward',kit:1,d:'Allies next to her take 2 less magic damage.'},
  kinship:{n:'Kinship',kit:1,d:'+2 Def and Res while next to her familiar.'},
  cleave:{n:'Cleave',kit:1,d:'When he attacks, enemies next to his target take 3 damage (it can’t finish them off).'},
  twinBolt:{n:'Lightning Strikes Twice',kit:1,d:'With a lightning sigil: +3 Spd when checking for a double attack, but his second strike deals 0.8× damage.'}
});

/* ---- abilities ----
   mp / cd: cost. side: foe, ally, self (centred on the user) or tile (an empty tile, for Leap).
   r: range from the user ([min,max], or 'wpn' = their weapon's range). shape: one, cross, area (3×3), burst1 (3×3 round
   the user), burst5 (5×5 round the user), burst2 (2 tiles round the user), field (the whole map), pierce (2 tiles in a line), cone (1 tile in front, then the 3 tiles behind it).
   aim: 'any' = aim at any tile in range (area spells); 'dir' = pick a direction (an adjacent tile).
   dmg: × attack power; hit: + Hit; hits: number of strikes; mag: uses Mag (a spell); el: element (colour, Attunement).
   st: [status, turns, chance] on the enemies hit; give: [status, turns] on the allies in the shape; self: statuses on the user.
   heal: × (Mag + 5); cure: removes bad statuses; push: tiles pushed back; once: once a fight; encore: the ally can act again. */
const ABIL={
  /* Kili (Archer) */
  aimedShot:{n:'Aimed Shot',cd:2,side:'foe',r:[2,5],dmg:1.5,sure:1,d:'A careful shot from range 2–5: 1.5× damage, and it never misses.'},
  pinningArrow:{n:'Pinning Arrow',cd:3,side:'foe',r:'wpn',dmg:.8,st:['root',2],d:'0.8× damage, and the target is Rooted (can’t move) for 2 turns.'},
  volley:{n:'Volley',cd:4,side:'foe',r:[3,5],shape:'area',aim:'any',dmg:.7,d:'Arrows rain on a 3×3 area 3–5 tiles away: 0.7× damage to every enemy in it.'},
  /* Vaar (Brawler) */
  shove:{n:'Shove',cd:2,side:'foe',r:[1,1],dmg:.8,push:1,d:'0.8× damage and push 1. Into a wall or unit: 3 more; into water, mud, magma or the void: 10.'},
  palmStrike:{n:'Palm Strike',cd:1,side:'foe',r:[1,1],dmg:1,push:2,d:'1.0× damage and push 2. Slamming into a wall or unit hurts more; falling off a ledge hurts too.'},
  flurry:{n:'Flurry',cd:3,side:'foe',r:[1,1],dmg:.5,hits:3,d:'3 quick strikes of 0.5×.'},
  leap:{n:'Leap',cd:4,side:'tile',r:[1,3],shape:'area',dmg:1.2,d:'Leap to an empty tile up to 3 away, ignoring height, and slam down: 1.2× damage to every enemy around the landing.'},
  /* Morrigan (Cultist) */
  drainTouch:{n:'Drain Touch',mp:4,mag:1,el:'dark',side:'foe',r:[1,1],dmg:1.2,d:'1.2× magic damage to an adjacent enemy.'},
  hex:{n:'Hex',tfx:'tendrils',mp:5,mag:1,el:'dark',side:'foe',r:[1,3],st:['weak',2],d:'The target is Weak (deals 30% less damage) for 2 turns.'},
  vortex:{n:'Vortex',tfx:'tendrils',mp:7,mag:1,el:'dark',side:'foe',r:[1,4],shape:'diamond2',aim:'any',dmg:.4,pull:1,d:'A dark whirl up to 4 away: 0.4× magic damage to every enemy within 2 tiles of it, and they are all pulled 1 tile towards the centre.'},
  darkPulse:{n:'Dark Pulse',mp:10,mag:1,el:'dark',side:'self',shape:'burst1',dmg:1,d:'1.0× magic damage to every enemy around her.'},
  /* Yvaine (Ice Mage) */
  iceShard:{n:'Ice Shard',mp:4,mag:1,el:'ice',side:'foe',r:[1,4],dmg:1,st:['chill',1],d:'1.0× magic damage up to 4 away, and Slow (−2 Move).'},
  iceShield:{n:'Ice Shield',mp:5,el:'ice',side:'ally',r:[0,4],give:['iceShield',3],d:'An ally up to 4 away (or herself) gets +3 Def for 3 turns.'},
  frostWall:{n:'Frost Wall',mp:8,el:'ice',side:'tile',wall:2,r:[1,4],shape:'wall',d:'Three tiles in a row, up to 4 away, freeze into ice walls for 2 enemy turns. Enemies can’t move through them; allies can. It can’t be put where an enemy stands.'},
  blizzard:{n:'Blizzard',tfx:'ice',mp:10,mag:1,el:'ice',side:'foe',r:[1,4],shape:'area',aim:'any',dmg:.7,st:['chill',1],d:'A 3×3 storm of ice up to 4 away: 0.7× magic damage and Slow to every enemy in it.'},
  /* Drecken (Elemental Mage) */
  spark:{n:'Lightning Bolt',tfx:'bolt',mp:4,mag:1,el:'lightning',side:'foe',r:[1,3],dmg:1,st:['stun',1,.15],d:'A bolt from the sky on one enemy up to 3 away: 1.0× magic damage, 15% chance to Stun.'},/* id kept as spark */
  thunderclap:{n:'Thunderclap',mp:10,mag:1,el:'lightning',side:'self',shape:'burst5',dmg:1.1,st:['stun',1,.3],d:'1.1× magic damage to every enemy within 2 tiles of him (a 5×5 square), 30% chance to Stun each.'},
  /* Pepr (Poisoner; cut, see docs/CHARACTERS.md): Poison Dart and Noxious Cloud are unused */
  poisonDart:{n:'Poison Dart',cd:2,side:'foe',r:[2,3],dmg:.6,psn:1,d:'0.6× damage from 2–3 tiles away, and the target is Poisoned.'},
  noxiousCloud:{n:'Noxious Cloud',cd:4,side:'foe',r:[1,3],shape:'area',aim:'any',dmg:.3,psn:1,st:['weak',1],d:'A 3×3 cloud up to 3 away: 0.3× damage, Poison and Weak (30% less damage) for a turn on every enemy in it.'},
  /* unused for now (was Yvaine's) */
  flameBurst:{n:'Flame Burst',mp:5,mag:1,el:'fire',side:'foe',r:[1,3],shape:'cross',aim:'any',dmg:.9,st:['burn',2,.3],d:'A cross of fire up to 3 away: 0.9× magic damage, 30% chance to Burn.'},
  frostWave:{n:'Frost Wave',tfx:'breath',mp:7,mag:1,el:'ice',side:'foe',r:[1,1],shape:'cone',aim:'dir',dmg:.9,st:['chill',1],d:'A cone of frost (4 tiles): 0.9× magic damage and Slow (−2 Move).'},
  chainLightning:{n:'Chain Lightning',mp:9,mag:1,el:'lightning',side:'foe',r:[1,4],dmg:1,chain:[2,.6],d:'1.0× magic damage, then it bounces up to 2 times, each to an enemy within 2 tiles of the last one hit, at 0.6×.'},
  /* Aldric (Knight) */
  sunder:{n:'Sunder',cd:2,side:'foe',r:[1,1],dmg:1.2,st:['sunder',2],d:'1.2× damage, and the target has −3 Def for 2 turns.'},
  valiantThrust:{n:'Valiant Thrust',cd:3,side:'foe',r:[1,1],shape:'pierce',aim:'dir',dmg:1,d:'A lunge through 2 tiles in a line: 1.0× damage to both.'},
  cover:{n:'Cover',cd:3,side:'ally',r:[1,1],give:['cover',1],d:'Until his next turn, attacks on an adjacent ally hit him instead.'},
  /* Maelis (Mender) */
  mend:{n:'Mend',mp:4,side:'ally',r:[0,3],heal:1.2,d:'Heal an ally up to 3 away (or herself): 1.2× (Mag + 5).'},
  circleOfRest:{n:'Circle of Rest',mp:8,side:'ally',r:[0,3],shape:'cross',aim:'any',heal:.8,cure:1,d:'Heals every ally in a cross for 0.8× (Mag + 5) and cures their bad statuses.'},
  purify:{n:'Purify',mp:3,side:'ally',r:[0,3],cure:1,d:'Cures every bad status on an ally up to 3 away (or herself): Poison and Stone too.'},
  flameWall:{n:'Flame Wall',mp:8,el:'fire',side:'tile',fwall:2,r:[1,3],shape:'wall',d:'Three tiles in a row, up to 3 away, burst into flame for 2 enemy turns. Enemies that move through the fire, or start their turn in it, take 4 damage.'},
  fireBolt:{n:'Fireball',tfx:'fire',mp:5,mag:1,el:'fire',side:'foe',r:[1,3],dmg:1.2,st:['burn',2,.5],d:'A fireball at an enemy up to 3 away: 1.2× magic damage, 50% chance to Burn.'},
  flameBurst:{n:'Flame Burst',tfx:'fire',mp:7,mag:1,el:'fire',side:'self',shape:'burst1',dmg:1,st:['burn',1],d:'Flames erupt around him: 1.0× magic damage and Burn to every enemy next to him.'},
  meteor:{n:'Meteor',tfx:'fire',mp:12,mag:1,el:'fire',side:'foe',r:[2,5],shape:'area',aim:'any',dmg:1.2,st:['burn',2],d:'A falling star on a 3×3 area 2–5 away: 1.2× magic damage and Burn to every enemy in it.'},
  circleOfFire:{n:'Circle of Fire',tfx:'fire',mp:8,mag:1,el:'fire',side:'foe',r:[1,3],shape:'area',aim:'any',dmg:.9,st:['burn',2],d:'A ring of flame on a 3×3 area up to 3 away: 0.9× magic damage and Burn to every enemy in it.'},
  /* Maelis's weak light attack (placeholder fx until Rhi's animation) */
  smite:{n:'Smite',tfx:'holy',snd:'holy',mp:3,mag:1,el:'light',side:'foe',r:[1,2],dmg:.6,d:'A shaft of light on one enemy up to 2 away: 0.6× magic damage. Light: ×2 against Infernal foes and anything weak to it.'},
  holyBombardment:{n:'Holy Bombardment',tfx:'holy',snd:'holy',mp:10,mag:1,el:'light',side:'foe',r:[1,3],shape:'area',aim:'any',dmg:.8,d:'Pillars of light strike a 3×3 area up to 3 away: 0.8× magic damage to every enemy in it.'},
  sanctuary:{n:'Sanctuary',afx:'sanctuary',mp:10,side:'ally',r:[0,2],shape:'area',aim:'any',give:['guard',1],d:'Guard (30% less damage) on every ally in a 3×3 area until your next turn.'},
  /* Rook (Rogue) */
  backstab:{n:'Flanking Strike',cd:2,side:'foe',r:[1,1],dmg:1,backstab:1,d:'1.0× damage, 1.5× when another ally is next to the target.'},
  smokeBomb:{n:'Smoke Bomb',tfx:'smoke',cd:4,side:'self',shape:'burst1',st:['blind',1],give:['smoke',1],d:'Enemies around him are Blinded (−20 Hit); he and allies around him get +30 Avoid until your next turn.'},
  tumble:{n:'Tumble',cd:2,side:'self',tumble:1,free:1,d:'Move up to 2 more tiles, ignoring height. Doesn’t use his action.'},
  /* Rhyn (Shieldmaiden) */
  shieldBash:{n:'Shield Bash',cd:2,side:'foe',r:[1,1],dmg:1.2,push:1,d:'1.2× damage and push 1.'},
  rescue:{n:'Rescue',cd:3,side:'ally',r:[2,3],rescue:1,d:'Pulls an ally up to 3 away to a free tile next to her (you pick which).'},
  challenge:{n:'Challenge',cd:3,side:'self',shape:'burst2',st:['challenged',1],d:'Enemies within 2 tiles must attack her next turn, if they can reach her.'},
  holdTheLine:{n:'Hold the Line',cd:4,side:'self',self:[['guard',1],['steady',1]],d:'Guard (30% less damage), and she can’t be pushed, until your next turn.'},
  /* Raptor (Fighter) */
  bellow:{n:'War Cry',cd:3,side:'self',shape:'burst1',st:['weak',1],/* Raptor's (Arthur's Rally has the id warCry) */d:'A crocodile’s bellow: enemies around him are Weakened (deal 30% less damage).'},
  tailSweep:{n:'Tail Sweep',cd:3,side:'foe',r:[1,1],dmg:.5,push:1,st:['weak',1],d:'A sweep of his tail: 0.5× damage, pushes the enemy back 1 tile and Weakens it (deals 30% less damage) for a turn. Good for peeling a foe off an ally.'},
  stormOfSteel:{n:'Storm of Steel',cd:3,side:'foe',r:[1,1],dmg:.6,hits:4,crit:1,d:'Four cuts from both swords at 0.6× each; every cut can crit.'},
  /* Lysander (Minstrel) */
  songOfValour:{n:'Song of Valour',mp:6,side:'self',shape:'burst2',give:['valour',2],others:1,d:'Allies within 2 tiles deal 20% more damage for 2 turns.'},
  lullaby:{n:'Lullaby',mp:8,side:'foe',r:[1,1],shape:'cone',aim:'dir',st:['stun',1,.5],d:'A cone of song (4 tiles): 50% chance to Stun each enemy hit.'},
  soothingBallad:{n:'Soothing Ballad',cd:3,side:'self',shape:'burst1',give:['shell',2],others:1,d:'A steadying tune: allies around him get +2 Def and +2 Res for 2 turns. Ready again 3 turns later.'},
  encore:{n:'Encore',mp:15,once:1,side:'ally',r:[1,3],encore:1,d:'An ally up to 3 away who has already acted can act again this turn. Once a fight.'},
  /* Arthur (Cavalier) */
  lanceCharge:{n:'Lance Charge',cd:3,side:'foe',r:[2,4],dmg:1.3,charge:1,d:'Charges an enemy 2–4 tiles away, running up beside it: 1.3× damage.'},
  overrun:{n:'Overrun',cd:3,side:'foe',r:[1,1],shape:'pierce',aim:'dir',dmg:1,d:'Rides through 2 tiles in a line: 1.0× damage to both.'},
  warCry:{n:'Rally',cd:4,side:'self',shape:'burst2',give:['quickened',1],others:1,d:'Allies within 2 tiles get +1 Move and +1 Spd for a turn.'},/* Arthur's (id kept as warCry) */
  /* Kaya (Horse Archer) */
  quickShot:{n:'Quick Shot',cd:3,side:'foe',r:'wpn',dmg:.6,hits:2,d:'Two fast arrows of 0.6×.'},
  markPrey:{n:'Mark Prey',cd:2,side:'foe',r:'wpn',dmg:.8,st:['sunder',2],d:'0.8× damage, and the target has −3 Def for 2 turns.'},
  rideOn:{n:'Ride On',cd:2,side:'self',tumble:1,free:1,d:'Move up to 2 more tiles, ignoring height. Doesn’t use her action.'},
  /* Jun (Swordsman) */
  flashStep:{n:'Asura Slash',fx:slashWave,dbl:1,cd:3,side:'foe',r:[1,2],dmg:1.1,d:'Sends a cutting wave at an enemy up to 2 tiles away: 1.1× damage, twice if he’s fast enough to double (4+ Spd faster). Jun stays where he is.'},
  twinSlash:{n:'Flowing Blade',cd:2,side:'foe',r:[1,1],dmg:.6,hits:3,d:'Three flowing cuts of 0.6×.'},
  counterStance:{n:'Counter Stance',cd:3,side:'self',self:[['guard',1],['shieldUp',1]],d:'Guard (30% less damage), and his counterattacks deal 1.3×, until your next turn.'},
  /* Celestine (Paladin) */
  radiantThrust:{n:'Radiant Thrust',cd:2,side:'foe',r:[1,1],dmg:1.2,st:['blind',1],d:'1.2× damage, and the target is Blinded (−20 Hit).'},
  layOnHands:{n:'Lay on Hands',cd:3,side:'ally',r:[0,1],heal:.8,cure:1,d:'Heals an adjacent ally (or herself) 0.8× (Mag + 5) and cures their bad statuses.'},
  auraOfLight:{n:'Aura of Light',cd:4,side:'self',shape:'burst1',give:['shell',2],d:'She and allies around her get +2 Def and +2 Res for 2 turns.'},
  /* Seren (Summoner) */
  bondMend:{n:'Bond Mend',mp:4,side:'ally',r:[0,3],heal:1,d:'Heal an ally (or her familiar) up to 3 away: 1.0× (Mag + 5).'},
  spiritWard:{n:'Spirit Ward',mp:5,side:'ally',r:[0,3],give:['shell',2],d:'An ally up to 3 away gets +2 Def and +2 Res for 2 turns.'},
  /* Zwei (Mercenary) */
  heavyBlow:{n:'Heavy Blow',cd:2,side:'foe',r:[1,1],dmg:1.5,hit:-10,d:'1.5× damage, but less accurate.'},
  whirlwind:{n:'Whirlwind',cd:3,side:'self',shape:'burst1',dmg:.9,d:'Spins his blades: 0.9× damage to every enemy around him.'},
  battleFocus:{n:'Battle Focus',cd:4,side:'self',self:[['rally',2]],d:'+2 Str and +2 Def for 2 turns.'},
  /* Bard versions of Lysander's songs (KITS.lysander.asc) */
  anthem:{n:'Anthem of Valour',mp:6,side:'self',shape:'burst2',give:['anthem',2],others:1,d:'Allies within 2 tiles deal 30% more damage and get +10 Hit for 2 turns.'},
  grandLullaby:{n:'Lullaby',mp:6,side:'foe',r:[1,1],shape:'cone',aim:'dir',st:['stun',1,.65],d:'A cone of song (4 tiles): 65% chance to Stun each enemy hit.'},
  soothingHymn:{n:'Soothing Hymn',cd:2,side:'self',shape:'burst1',give:['shell',2],cure:1,others:1,d:'Allies around him get +2 Def and +2 Res for 2 turns and are cured of bad statuses. Ready again 2 turns later.'},
};
/* the kits: passive, MP pool (spellcasters) and abilities */
const KITS={
  kili:{passive:'keenEye',mp:0,abil:['aimedShot','pinningArrow','volley']},
  vaar:{passive:'outlander',mp:0,abil:['shove','flurry','leap']},
  morrigan:{passive:'siphon',mp:24,abil:['drainTouch','hex','vortex','darkPulse']},
  yvaine:{passive:'coldSnap',mp:28,abil:['iceShard','frostWave','blizzard','iceShield','frostWall']},
  drecken:{passive:'twinBolt',mp:28,abil:['spark','chainLightning','thunderclap']},
  aldric:{passive:'plate',mp:0,abil:['sunder','valiantThrust','cover']},
  maelis:{passive:'lastLight',mp:26,abil:['smite','purify','circleOfRest','sanctuary'],add:{Saint:['holyBombardment','revivify']}},/* add: abilities gained on ascending */
  klaus:{mp:28,abil:['fireBolt','flameWall','circleOfFire','flameBurst'],add:{Pyrolord:['meteor']}},/* his passive is his personal skill, Ember Heart */
  /* these use their personal skill (PERSONAL) as the passive */
  arthur:{mp:0,abil:['lanceCharge','overrun','warCry']},
  kaya:{mp:0,abil:['quickShot','markPrey','rideOn']},
  jun:{mp:0,abil:['flashStep','twinSlash','counterStance']},
  celestine:{mp:0,abil:['radiantThrust','layOnHands','auraOfLight']},
  seren:{mp:22,abil:['bondMend','spiritWard','spiritBoon']},
  zwei:{mp:0,abil:['heavyBlow','whirlwind','battleFocus']},
  rook:{passive:'slippery',mp:0,abil:['backstab','smokeBomb','tumble']},
  rhyn:{passive:'heroic',mp:0,abil:['heroicLeap','shieldBash','challenge','holdTheLine','rescue']},
  raptor:{passive:'twinFangs',mp:0,abil:['bellow','tailSweep','whirlwind','counterStance']},
  lysander:{passive:'audience',mp:24,abil:['songOfValour','lullaby','soothingBallad','encore'],
    asc:{'Bard':{songOfValour:'anthem',lullaby:'grandLullaby',soothingBallad:'soothingHymn'}}}/* as a Bard: stronger songs, shorter waits */
};
const kitOf=u=>u&&u.cast&&KITS[u.cast]||null;
/* personal skills for characters without a kit (KITS passives cover the rest) */
const PERSONAL={arthur:'charger',kaya:'outrider',jun:'iaido',klaus:'emberHeart',celestine:'lightWard',seren:'quickStudy',zwei:'cleave'};
const abilOf=u=>{if(u&&(u.team==='e'||u.summon)&&MKITS[u.cls])return MKITS[u.cls];/* summons (Seren's frog) use their monster kit too */const k=kitOf(u);if(!k)return[];const cn=CLS[u.cls].n,sw=k.asc&&k.asc[cn],l=sw?k.abil.map(id=>sw[id]||id):k.abil;return k.add&&k.add[cn]?[...l,...k.add[cn]]:l};

/* ---- monster moves: 2 per monster, cooldowns only (no MP). Extra fields: stone (Stone, bosses immune), psn (Poison),
   solo (a self move that only affects the user), healPct (heals this share of max HP), healFlat (heals this many HP), heal (heals heal × (Mag + 5)), leech (heals itself for the damage it deals). The enemy AI picks between
   these and a normal attack by score (aiAbil in 12-turns.js). Monsters not listed here still only attack. */
Object.assign(ABIL,{
  stoneGaze:{n:'Stone Gaze',cd:5,mag:1,side:'foe',r:[1,1],dmg:.5,stone:.5,d:'0.5× magic damage, and a 50% chance the target is turned to Stone: it skips its next turn and can’t counter. Bosses are immune.'},
  constrict:{n:'Constrict',cd:2,mag:1,side:'foe',r:[1,1],dmg:.8,st:['root',1],psn:1,d:'0.8× magic damage; the target is Rooted and Poisoned.'},
  gunkShot:{n:'Gunk Shot',tfx:'gunk',cd:3,mag:1,side:'foe',r:[2,3],dmg:.8,st:['chill',1],d:'Flings a lump of itself 2–3 tiles: 0.8× magic damage, and the target is Slowed.'},
  mudHeal:{n:'Mud Heal',cd:4,side:'self',solo:1,heal:1,d:'Soaks up the swamp: heals Mag + 5 HP.'},
  grip:{n:'Grip',cd:3,side:'foe',r:[1,1],dmg:.5,st:['root',1],d:'Clamps its jaws on: 0.5× damage, and the target is Rooted (can’t move) for a turn.'},
  howl:{n:'Howl',cd:4,side:'self',shape:'burst2',give:['rally',2],others:1,d:'Allies within 2 tiles are Rallied (+2 Str, +2 Def) for 2 turns.'},
  hamstring:{n:'Hamstring',cd:3,side:'foe',r:[1,1],dmg:.8,st:['chill',1],d:'0.8× damage, and the target is Slowed.'},
  frostBite:{n:'Frost Bite',cd:3,side:'foe',r:[1,1],dmg:1,st:['chill',1],d:'1.0× damage, and the target is Slowed.'},
  acidSpit:{n:'Acid Spit',cd:3,side:'foe',r:[1,3],dmg:1,psn:1,fx:async(u,t)=>{mapPose(u,'swing',t);await acidSpew(u,t)}/* the frog's glob of acid */,d:'Spits acid up to 3 tiles: 1.0× damage and Poison.'},
  graspingRoots:{n:'Grasping Roots',tfx:'leaves',cd:3,mag:1,el:'earth',side:'foe',r:[1,3],dmg:.7,st:['root',1],d:'Blighted roots burst from the ground up to 3 away: 0.7× magic damage, and the target is Rooted.'},
  barkSkin:{n:'Bark Skin',tfx:'leafGuard',cd:4,side:'self',solo:1,self:[['guard',1]],d:'Guard (30% less damage) until its next turn.'},
  maul:{n:'Maul',cd:3,side:'foe',r:[1,1],dmg:1.5,st:['sunder',2],d:'1.5× damage, and the target is Sundered (−3 Def) for 2 turns.'},
  roar:{n:'Roar',cd:4,side:'self',shape:'burst2',st:['weak',1],d:'Enemies within 2 tiles are Weakened (deal 30% less damage).'},
  screech:{n:'Screech',cd:4,side:'self',shape:'burst2',st:['screech',2],d:'Enemies within 2 tiles are Deafened (−2 Str and −2 Mag) for 2 turns.'},
  fireball:{n:'Fireball',cd:3,mag:1,el:'fire',side:'foe',r:[2,3],dmg:.8,st:['burn',2],d:'A fireball from 2–3 tiles away: 0.8× magic damage and Burn.'},
  flicker:{n:'Flicker',cd:3,side:'tile',r:[1,4],d:'Blinks to an empty tile up to 4 away.'},
  moltenFist:{n:'Molten Fist',cd:3,side:'foe',r:[1,1],dmg:1.2,st:['burn',2],d:'1.2× damage and Burn.'},
  eruption:{n:'Eruption',cd:4,side:'self',shape:'burst1',dmg:.8,d:'0.8× damage to every enemy around it.'},
  searingBreath:{n:'Searing Breath',cd:3,mag:1,el:'fire',side:'foe',r:[1,1],shape:'cone',aim:'dir',dmg:1,st:['burn',2],d:'A cone of fire (4 tiles): 1.0× magic damage and Burn.'},
  wingGust:{n:'Wing Gust',snd:'wind',cd:4,side:'self',shape:'burst2',dmg:.5,push:1,d:'0.5× damage and push 1 to every enemy within 2 tiles.'},
  burrow:{n:'Burrow',cd:3,side:'tile',r:[1,4],shape:'area',dmg:.9,d:'Tunnels to an empty tile up to 4 away and bursts out: 0.9× damage to every enemy around it.'},
  sandBlast:{n:'Sand Blast',cd:3,side:'foe',r:[1,1],shape:'cone',aim:'dir',dmg:.8,st:['blind',2],d:'A cone of sand (4 tiles): 0.8× damage and Blind.'},
  iceBurst:{n:'Ice Burst',cd:4,mag:1,side:'self',shape:'burst1',dmg:1,el:'ice',d:'Bursts apart into ice spikes: 1.0× magic ice damage to every enemy around it.'},
  deathRoll:{n:'Death Roll',snd:'water',fx:krondisRollFx,cd:3,prio:1,/* the AI always uses it when it can reach someone */side:'foe',r:[1,1],dmg:.7,hits:3,d:'Grabs and rolls: three hits of 0.7× damage.'},
  boulderToss:{n:'Boulder Toss',fx:boulderFx,snd:'earth',cd:3,side:'foe',r:[2,4],dmg:1,d:'Hurls a boulder at a target 2–4 tiles away: 1.0× damage.'},
  stalagmite:{n:'Stalagmite',tfx:'spike',cd:3,side:'foe',r:[1,3],dmg:1,flat:5,st:['chill',1],d:'Pyrite bursts up under a target up to 3 away: 5 damage (ignores Def), and the target is Slowed.'},
  groundSlam:{n:'Ground Slam',cd:3,side:'self',shape:'burst1',dmg:.7,d:'0.7× damage to every enemy around it.'},
  heroicLeap:{n:'Heroic Leap',cd:3,side:'foe',r:[1,3],dmg:1.5,leapTo:1,eff:['colossal'],d:'Leaps up to 2 tiles, over any height, to land beside an enemy up to 3 away and strike it: 1.5× damage, effective against colossal foes.'},
  charge:{n:'Charge',cd:3,side:'foe',r:[1,2],dmg:1.2,charge:1,d:'Charges a target up to 2 away (one tile further than it can reach): 1.2× damage.'},
  iceSpray:{n:'Ice Spray',tfx:'breath',snd:'ice',cd:3,side:'foe',r:[1,1],shape:'cone',aim:'dir',dmg:.8,st:['chill',1],d:'A cone of ice (4 tiles): 0.8× damage and Slow.'},
  flameBite:{n:'Flame Bite',cd:3,side:'foe',r:[1,1],dmg:1,st:['burn',2],d:'1.0× damage and Burn.'},
  hunkerDown:{n:'Hunker Down',once:1,side:'self',solo:1,self:[['shell',99]],when:u=>u.hp*2<u.maxhp,d:'Below half HP: withdraws into her shell and her amethysts grow, +2 Def and +2 Res for the rest of the fight.'},
  leech:{n:'Leech',cd:2,mag:1,side:'foe',r:[1,1],dmg:.8,leech:1,d:'0.8× magic damage to an adjacent enemy, and heals itself for the damage dealt.'},
  gemGuard:{n:'Gem Guard',cd:3,side:'self',shape:'burst1',give:['gemGuard',2],d:'Folds its crystal wings into a shield: it and allies around it get +1 Def and +1 Res for 2 turns.'},
  shieldCharge:{n:'Charge',cd:3,side:'foe',r:[1,2],dmg:1.5,charge:1,push:1,d:'Rams a target up to 2 away behind its folded wings: 1.5× damage and knocks it back 1.'},
  corruptedWave:{n:'Corrupted Wave',cd:3,mag:1,el:'dark',side:'foe',r:[1,1],shape:'cone',dmg:.8,st:['chill',2],d:'The ankh pulses out a wave of blight: 0.8× magic damage to the tile in front and the 3 behind it, and those hit are Slowed for 2 turns.'},
  avalanche:{n:'Avalanche',cd:3,tfx:'avalanche',side:'foe',r:[1,3],shape:'area',aim:'any',dmg:.8,st:['chill',1],shake:1,d:'Brings the snow down on a 3×3 area up to 3 away: 0.8× damage, and every enemy hit is Slowed.'},
  yetiRoar:{n:'Roar',cd:4,sure:1,side:'self',shape:'field',st:['cowed',2],shake:1,d:'A roar that shakes the ground: every enemy on the field is Cowed (−1 Str, Mag, Def and Res) for 2 turns.'},
  amethystBarrage:{n:'Amethyst Barrage',cd:2,mag:1,el:'crystal',side:'foe',r:[2,4],dmg:.5,hits:3,when:u=>hasSt(u,'shell'),d:'Only while hunkered down: fires her amethysts at a target 2–4 away, three hits of 0.5× magic damage.'},
  roll:{n:'Roll',cd:3,side:'foe',r:[1,3],dmg:1,charge:1,d:'Curls into a ball and rolls into a target up to 3 away: 1.0× damage.'},
  curlUp:{n:'Curl Up',cd:4,side:'self',solo:1,self:[['guard',1]],d:'Curls into its armour: takes 30% less damage until its next turn.'},
  venomSting:{n:'Venom Sting',cd:3,side:'foe',r:[1,1],dmg:.8,psn:1,d:'Strikes with its tail: 0.8× damage, and the target is Poisoned.'},
  bound:{n:'Bound',cd:4,side:'tile',r:[1,3],bound:1,d:'Leaps up or down a ledge 2–3 high to a tile up to 3 away, at no Move cost.'},
  acidPool:{n:'Acid Pool',cd:3,side:'tile',r:[1,3],shape:'sq2',acid:3,d:'Spits a 2×2 pool of acid up to 3 away for 3 enemy turns: enemies it lands on, or that start or end their turn in it, are Poisoned (2 damage at the start of each of their turns, for 3 turns). Fire sets it off: it explodes for 12 damage to every enemy standing in it.'},
  spiritBoon:{n:'Spirit Boon',mp:5,side:'ally',r:[1,4],summonOnly:1,give:['boon',3],d:'Her familiar, up to 4 away, gets +2 to its attack (Str or Mag) and +2 Def for 3 turns.'},
  revivify:{n:'Revivify',mp:12,once:1,side:'ally',r:[0,3],give:['halo',99],d:'An ally up to 3 away (or herself) gets a halo. The next time they would fall this fight, they get back up with half their HP instead, and the halo is gone. Once per fight.'},
  regenerate:{n:'Regenerate',cd:4,side:'self',solo:1,healPct:.3,d:'Heals 30% of its max HP.'}
});
const MKITS={
  Lamia:['stoneGaze','constrict'],MudMonster:['gunkShot','mudHeal'],BogLurker:['grip'],
  Wolf:['howl','hamstring'],BlightedTreant:['graspingRoots','barkSkin'],HollowBear:['maul','roar'],
  MagmaSprite:['fireball','flicker'],BoulderGolem:['moltenFist','eruption','boulderToss'],MagmaDragon:['searingBreath','wingGust'],
  SandWorm:['burrow','sandBlast'],Krondis:['deathRoll','corruptedWave'],PyriteColossus:['stalagmite','boulderToss'],AmethystGolem:['boulderToss','shieldBash'],CaveBat:['leech','screech'],Armadillo:['roll','curlUp'],Scorpion:['venomSting'],SpiritFrog:['acidSpit','acidPool'],Yeti:['groundSlam','yetiRoar','avalanche']/* a boss: a third move */,BlightedStag:['charge','bound'],AmethystTurtle:['hunkerDown','amethystBarrage'],GemSentinel:['gemGuard','shieldCharge'],FrostWolf:['frostBite','howl'],FrostWorm:['burrow','iceSpray'],HellHound:['flameBite','howl'],IceGolem:['iceBurst','regenerate']
};
/* the Moves block on an enemy's Details sheet */
function monSheet(u){const l=u.team==='e'?MKITS[u.cls]:null,P=PASSIVE[pasOf(u)],ph=P?`<div class="skr"><b>${P.n}</b><span class="tag">Passive</span><small>${P.d}</small></div>`:'';if(!l)return P?`<div class="sskill"><div class="skh"><span class="sl">Passive</span></div><div class="skl">${ph}</div></div>`:'';
  return`<div class="sskill"><div class="skh"><span class="sl">Moves</span></div><div class="skl">${ph}${l.map(id=>{const a=ABIL[id],cd=(u.cd||{})[id]||0;return`<div class="skr"><b>${a.n}</b><span class="tag">${cd?`Ready in ${cd}`:'Ready'} · CD ${a.cd}</span><small>${a.d}</small></div>`}).join('')}</div></div>`}
/* the moves line on an enemy's info card */
const pasLine=u=>{const p=PASSIVE[pasOf(u)];return p?`<div class="eq">Passive: <b class="sk" title="${p.d}">${p.n}</b></div>`:''};
function monMoves(u){const l=u.team==='e'?MKITS[u.cls]:null;if(!l)return pasLine(u);return pasLine(u)+`<div class="eq">Moves: ${l.map(id=>{const cd=(u.cd||{})[id]||0;return`<b class="sk" title="${ABIL[id].d}">${ABIL[id].n}</b>${cd?` (ready in ${cd})`:''}`}).join(' · ')}</div>`}
const mpMax=u=>(kitOf(u)||{mp:0}).mp;
const MP_REGEN=2;
/* abilities are a little less accurate than a basic attack */
const ABIL_COUNTER=true;/* test: single-target abilities can be countered (see useAbility0) */
const ABIL_HIT=0;
/* MP cost after Attunement */
function abCost(u,id){const a=ABIL[id];if(!a.mp)return 0;return Math.max(0,a.mp-(has(u,'attunement')&&u.lastEl&&a.el&&u.lastEl!==a.el?2:0)-(u.team==='p'&&R('riddle')?1:0))}
/* cooldown after use (the Sphinx's Riddle takes a turn off, never under 1) */
/* Sphinx's Riddle and Quickberries each take 1 turn off cooldowns (never below 1) */
const abCd=(u,id)=>{const c=ABIL[id].cd||0;return c&&u.team==='p'?Math.max(1,c-(R('riddle')?1:0)-(M('quickberry')?1:0)):c};
/* why an ability can't be used right now (null if it can) */
function abBlock(u,id){const a=ABIL[id],cd=(u.cd||{})[id]||0;if(a.once&&cd>0)return'Used this fight';if(cd>0)return`Ready in ${cd} turn${cd>1?'s':''}`;if(a.mp&&(u.mp||0)<abCost(u,id))return'Not enough MP';
  if(a.side!=='self'&&!aimTiles(u,id).size)return'No target in range';return null}

/* ---- combat hooks (called from calc, reach and the turn loop) ---- */
/* the last step of every damage roll: Weak, Guard, Bulwark, Counter Stance */
/* br (optional): collects [label, multiplier] for the dev-mode breakdown */
function dmgMods(x,y,ctx,dmg,br){
  let m=1;const f=(l,v)=>{m*=v;if(br)br.push([l,v])};if(hasSt(x,'weak'))f('Weak',.7);if(hasSt(x,'anthem'))f('Anthem',1.3);else if(hasSt(x,'valour'))f('Valour',1.2);if(hasSt(y,'guard'))f('Target on Guard',.7);if(hasSt(x,'shieldUp')&&ctx&&ctx.init!==x)f('Shield Up counter',1.3);
  return Math.max(0,Math.round(dmg*m));
}
/* Pow/Def/Hit/Avoid/Crit changes from statuses and passives, added inside calc() */
function stCalc(x,xw,y){
  const phys=!xw.mag,fx=x.hp>=x.maxhp,fy=y.hp>=y.maxhp,o={pow:0,df:0,acc:0,avo:0,crit:0,src:{pow:[],df:[],acc:[],avo:[],crit:[]}};
  /* each term with its name, for the green +N tooltip */
  const put=(k,l,v)=>{if(v){o[k]+=v;o.src[k].push([l,v])}},S=k=>(STATUS[k]||{}).n||k,K=k=>(SKILLS[k]||{}).n||k;
  put('pow',S('rally'),hasSt(x,'rally')&&phys?2:0);put('pow',S('screech'),hasSt(x,'screech')?-2:0);put('pow',S('cowed'),hasSt(x,'cowed')?-1:0);put('pow',S('boon'),hasSt(x,'boon')?2:0);put('pow',(PASSIVE.pincer||{}).n||'Pincer',pinc(x,y));
  put('df',S('rally'),phys&&hasSt(y,'rally')?2:0);put('df',S('boon'),phys&&hasSt(y,'boon')?2:0);put('df',S('sunder'),phys&&hasSt(y,'sunder')?-3:0);put('df',S('shell'),hasSt(y,'shell')?2:0);put('df',S('gemGuard'),hasSt(y,'gemGuard')?1:0);put('df',S('cowed'),hasSt(y,'cowed')?-1:0);put('df',K('plate'),phys&&has(y,'plate')?2:0);put('df',S('iceShield'),phys&&hasSt(y,'iceShield')?3:0);
  put('acc',S('blind'),hasSt(x,'blind')?-20:0);put('acc',S('anthem'),hasSt(x,'anthem')?10:0);put('acc',K('audience'),state.units.some(o=>o!==x&&o.hp>0&&o.team===x.team&&has(o,'audience')&&man(o,x)<=2)?10:0);
  put('avo',S('smoke'),hasSt(y,'smoke')?30:0);put('avo',K('beginnersLuck'),has(y,'beginnersLuck')&&fy?10:0);put('crit',K('beginnersLuck'),has(x,'beginnersLuck')&&fx?10:0);
  return o;
}
const eagle=()=>0;/* Eagle Eye (Kili's old +1 bow range) is gone: every bow is 2-3 now */
/* zone of control: starting next to a hostile unit costs 1 Move (Slippery ignores it). Doesn't stack with Slow: the bigger penalty applies */
const zoc=u=>!has(u,'slippery')&&!has(u,'outrider')&&state.units.some(o=>o.hp>0&&!o.wall&&hostile(o,u)&&man(o,u)===1);
const stMov=u=>Math.max(hasSt(u,'chill')?2:0,zoc(u)?1:0);

/* ---- shapes and targets ---- */
const inB=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
function abRange(u,id){const a=ABIL[id];if(a.r!=='wpn')return a.r;let r0=9,r1=0;u.items.forEach(it=>{const w=IT[it.k];if(isWpn(it.k)&&canUse(u,it.k)){r0=Math.min(r0,w.r[0]);r1=Math.max(r1,w.r[1]+eagle(u,w))}});return r1?[r0,r1]:[1,1]}
/* the tiles an ability touches when aimed at (tx,ty) */
function shapeTiles(u,id,tx,ty){
  const a=ABIL[id],sh=a.shape||'one',out=[];const add=(x,y)=>{if(inB(x,y))out.push([x,y])};
  if(a.side==='self'&&sh==='field'){for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(man(u,{x,y}))add(x,y);return out}/* the whole map */
  if(a.side==='self'){const R=sh==='burst2'||sh==='burst5'?2:1,z=u.sz||1;for(let y=u.y-R;y<u.y+z+R;y++)for(let x=u.x-R;x<u.x+z+R;x++){const d=man(u,{x,y});if(!d)continue;if(sh==='burst2'?d<=2:Math.max(Math.max(0,u.x-x,x-(u.x+z-1)),Math.max(0,u.y-y,y-(u.y+z-1)))<=R)add(x,y)}return out}
  if(sh==='one')add(tx,ty);
  else if(sh==='cross'){add(tx,ty);for(const[dx,dy]of DIRS)add(tx+dx,ty+dy)}
  else if(sh==='wall'){const ac=Math.abs(tx-u.x)>=Math.abs(ty-u.y);for(let s=-1;s<=1;s++)add(tx+(ac?0:s),ty+(ac?s:0))}
  else if(sh==='sq2'){add(tx,ty);add(tx+1,ty);add(tx,ty+1);add(tx+1,ty+1)}/* a 2×2 block from the aimed tile */
  else if(sh==='area'){for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)add(tx+dx,ty+dy)}
  else if(sh==='diamond2'){for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(Math.abs(dx)+Math.abs(dy)<=2)add(tx+dx,ty+dy)}
  else{const dx=Math.sign(tx-u.x),dy=Math.sign(ty-u.y),px=-dy,py=dx;
    if(sh==='pierce'){add(u.x+dx,u.y+dy);add(u.x+2*dx,u.y+2*dy)}
    if(sh==='cone')for(let d=1;d<=2;d++)for(let s=-(d-1);s<=d-1;s++)add(u.x+dx*d+px*s,u.y+dy*d+py*s)}
  return out;
}
/* the units an ability hits when aimed at (tx,ty): {foes, allies} */
function abHits(u,id,tx,ty){
  const a=ABIL[id],ts=shapeTiles(u,id,tx,ty),seen=new Set(),foes=[],allies=[];
  for(const[x,y]of ts){const o=unitAt(x,y);if(!o||o.hp<=0||seen.has(o.id))continue;seen.add(o.id);if(hostile(o,u))foes.push(o);else if(o!==u)allies.push(o)}
  if(a.side==='ally'&&ts.some(([x,y])=>x===u.x&&y===u.y))allies.unshift(u);
  if(a.side==='self'&&(a.give||a.self)&&!a.others&&!allies.includes(u))allies.unshift(u);
  if(a.solo)return{foes:[],allies:[u]};
  return{foes:a.side==='ally'?[]:foes,allies:a.side==='foe'||a.side==='tile'?[]:allies};
}
/* where an ability can be aimed: a Set of tile keys */
/* where a Charge lands: a free tile next to both the charger and its target that it could step onto normally (not a wall, not
   too high), so it can't leap a wall or a cliff. null: no way to charge that target */
/* where Heroic Leap lands: a free tile next to the target, at most 2 from the leaper, that isn't a wall; height doesn't matter */
function leapLand(u,t){return DIRS.map(([dx,dy])=>({x:t.x+dx,y:t.y+dy})).filter(p=>p.x>=0&&p.y>=0&&p.x<MW&&p.y<MH&&man(u,p)<=2&&!unitAt(p.x,p.y)&&mcost(u,p.x,p.y)<99).sort((a,b)=>man(u,a)-man(u,b))[0]||null}
function chargeLand(u,t){return DIRS.map(([dx,dy])=>({x:t.x+dx,y:t.y+dy})).find(p=>p.x>=0&&p.y>=0&&p.x<MW&&p.y<MH&&man(u,p)===1&&!unitAt(p.x,p.y)&&mcost(u,p.x,p.y)<99&&canStep(u,u.x,u.y,p.x,p.y))||null}
/* Rescue (Rhyn): pick the ally (abTap), then which free tile next to her it lands on. rescPick: the ally's id while choosing the tile */
let rescPick=null;
/* Revivify (Maelis): a unit with a halo that falls gets back up with half its HP, and loses the halo. Checked before the Phoenix Feather */
function haloSave(u){if(!u||u.hp>0||u.team!=='p'||!hasSt(u,'halo'))return false;delete u.st.halo;u.hp=Math.ceil(u.maxhp/2);pop(u,'Revivified!','heal');sfx('heal');if(typeof healFx==='function')healFx(u);{const el=uEls[u.id];if(el){el.classList.remove('revive');void el.offsetWidth;el.classList.add('revive');setTimeout(()=>el.classList.remove('revive'),D(1600))}}/* fades back in, slowly */return true}
function rescueTiles(u,t){const s=new Set();for(const[dx,dy]of DIRS){const x=u.x+dx,y=u.y+dy;if(inB(x,y)&&!unitAt(x,y)&&mcost(t,x,y)<99)s.add(key(x,y))}return s}
function aimTiles(u,id){
  const a=ABIL[id],[r0,r1]=abRange(u,id)||[0,0],s=new Set();
  if(a.side==='self'){s.add(key(u.x,u.y));return s}
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const d=man(u,{x,y});/* from the nearest edge of a big unit (Krondis is 2×2) */if(d<r0||d>r1)continue;
    if(a.charge&&d>1){const t=unitAt(x,y);if(!t||!chargeLand(u,t))continue}/* a Charge needs a way through to its target */
    if(a.leapTo&&d>1){const t=unitAt(x,y);if(!t||!leapLand(u,t))continue}/* Heroic Leap needs somewhere to land beside it */
    if(a.side==='foe'&&a.dmg&&!a.shape&&!a.leapTo&&tooHigh(u,unitAt(x,y)))continue;/* can't strike a single target more than 2 levels up (Heroic Leap jumps up to it) */
    if(a.rescue){const o=unitAt(x,y);if(o&&o!==u&&o.hp>0&&!hostile(o,u)&&!o.wall&&rescueTiles(u,o).size)s.add(key(x,y));continue}/* Rescue: an ally with somewhere next to her to go */
    if(a.aim==='dir'){if(d===1&&(abHits(u,id,x,y).foes.length||freezes(u,id,x,y)))s.add(key(x,y));continue}
    if(a.acid){if(ter(x,y).c<99)s.add(key(x,y));continue}/* an acid pool can land under anyone */
    if(a.bound){const dh=Math.abs(hOf(x,y)-hOf(u.x,u.y));if(!unitAt(x,y)&&mcost(u,x,y)<99&&dh>=2&&dh<=3)s.add(key(x,y));continue}/* Bound: only onto or off a 2–3 ledge */
    if(a.side==='tile'){const o=unitAt(x,y);if(!o&&mcost(u,x,y)<99&&!(a.wall&&shapeTiles(u,id,x,y).some(([wx,wy])=>{const e=unitAt(wx,wy);return e&&e.hp>0&&hostile(e,u)})))s.add(key(x,y));continue}/* an ice wall can't go where an enemy stands */
    if(a.aim==='any'){const h=abHits(u,id,x,y);if((a.side==='ally'?h.allies:h.foes).length||freezes(u,id,x,y))s.add(key(x,y));continue}
    const o=unitAt(x,y);if(o&&o.hp>0&&(a.side==='foe'?hostile(o,u):!hostile(o,u)&&(o!==u||r0===0)&&(!a.encore||o.acted)&&(!a.summonOnly||o.summon)))s.add(key(x,y))}
  return s;
}

/* ---- damage and healing numbers (used by the forecast and when the ability goes off) ---- */
function abWeapon(u,a){if(a.eff){const w=abWeapon(u,{...a,eff:null});return{...w,eff:[...(w.eff||[]),...a.eff]}}/* an ability that's effective against some foes (Heroic Leap: colossal) */

  if(a.mag){const i=u.items.findIndex(it=>IT[it.k].t==='art'&&canUse(u,it.k));const w=i>=0?IT[u.items[i].k]:{mt:4,hit:90,t:'art',mag:true};return Object.assign({},w,{el:a.el||w.el,mag:true})}
  const i=eqIdx(u);return i>=0?IT[u.items[i].k]:{n:'Fists',mt:0,hit:85,t:'blade',r:[1,1]};
}
function abBackstab(u,t){return state.units.some(o=>o!==u&&o.team===u.team&&o.hp>0&&man(o,t)===1)}
/* expected numbers against one target: {dmg (per strike), hit, n (strikes)} */
function abVs(u,id,t,mult){
  const a=ABIL[id],w=abWeapon(u,a),c=calc(u,w,t,null,{init:u,phase});let m=(mult||a.dmg||0);if(a.backstab&&abBackstab(u,t))m*=1.5;
  return{dmg:a.flat||resHalf(u,w,t,dmgMods(u,t,{init:u},Math.max(0,Math.round(c.pow*m)-c.df))),hit:a.sure?100:clamp(c.hit+(a.hit||0)+ABIL_HIT,0,100),n:(a.hits||1)*(a.dbl&&c.n>1?2:1)/* dbl: strikes twice when fast enough to double, like an attack */,eff:c.eff,c,m};
}
/* an ability's damage bonus for the forecast: relics / skills / statuses, plus what its multiplier adds when it's over 1× */
function abBonus(u,id,V){const src=dmgBonus(V.c).src.slice(),x=Math.round(V.c.pow*V.m)-V.c.pow;if(V.m>1&&x>0)src.push([ABIL[id].n,x]);return bonusChip(src)}
function healAmt(u,id,t){const a=ABIL[id];let h=a.healFlat?a.healFlat:a.healPct?Math.round(t.maxhp*a.healPct):Math.round((u.mag+5)*a.heal);if(has(u,'lastLight')&&t.hp*2<t.maxhp)h=Math.round(h*1.5);return Math.min(h,t.maxhp-t.hp)}
/* who Chain Lightning jumps to */
function chainTo(u,id,t){const a=ABIL[id],out=[];let at=t;for(let i=0;i<a.chain[0];i++){const n=state.units.filter(o=>o!==t&&!out.includes(o)&&o.hp>0&&hostile(o,u)&&man(o,at)<=2).sort((p,q)=>man(p,at)-man(q,at))[0];if(!n)break;out.push(n);at=n}return out}

/* ---- pushing ---- */
const canPush=t=>!(t.sz>1)&&pasOf(t)!=='heavy'&&!t.boss&&!has(t,'ironBody')&&!hasSt(t,'steady');
const HAZARD={water:['Splash','water'],mud:['Sunk','water'],lava:['Scorch','fire'],void:['Fall','landing']};
function pushUnit(u,t,n){
  if(!canPush(t)){pop(t,'Unmoved','miss');return 0}
  let dx=t.x-u.x,dy=t.y-u.y;if(Math.abs(dx)>=Math.abs(dy)){dx=Math.sign(dx);dy=0}else{dy=Math.sign(dy);dx=0}let hurt=0;
  for(let i=0;i<n;i++){const nx=t.x+dx,ny=t.y+dy,o=inB(nx,ny)&&unitAt(nx,ny);
    /* pushed into water, deep mud, magma or the void: 10 damage (fliers and lava-walkers just move in) */
    const hz=inB(nx,ny)&&!o&&mcost(t,nx,ny)>=99&&HAZARD[ter(nx,ny).k];if(hz){const d=Math.min(10,t.hp);t.hp-=d;hurt+=d;pop(t,hz[0]+' -'+d,'dmg');sfx(hz[1]);break}
    if(!inB(nx,ny)||mcost(t,nx,ny)>=99||o||hOf(nx,ny)-hOf(t.x,t.y)>jumpOf(t)){const d=Math.min(3,t.hp);t.hp-=d;hurt+=d;pop(t,'Slam -'+d,'dmg');sfx('earth');break}
    const fall=hOf(t.x,t.y)-hOf(nx,ny);t.x=nx;t.y=ny;if(fall>=2){const d=Math.min(2*fall,t.hp);t.hp-=d;hurt+=d;pop(t,'Fall -'+d,'dmg')}}
  return hurt;
}

/* ---- using an ability ---- */
/* the pose for a heal or buff: a hand-drawn 'cast' frame if the character has one; staff, sigil and lyre users raise it (their
   swing frame); anyone else (Celestine's sword swing, say) holds still rather than attack an ally */
const buffPose=u=>ART_PNG.has(castPngKey(u.cast,u.cls,'cast'))?'cast':CLS[u.cls].w.some(t=>t==='spirit'||t==='art'||t==='instrument')?'swing':null;
/* abilities: a cast member with two-handed casting art (castup, cast PNGs: Yvaine) uses it instead of the one-handed attack frames */
async function useAbility(u,id,tx,ty){u._casting=id;try{return await useAbility0(u,id,tx,ty)}finally{delete u._casting;if(u.hp>0&&uEls[u.id])mapPose(u,'idle')}}
async function useAbility0(u,id,tx,ty){
  const a=ABIL[id];busy=true;
  if(a.mp){u.mp-=abCost(u,id);if(a.el)u.lastEl=a.el}if(a.cd)(u.cd=u.cd||{})[id]=abCd(u,id);if(a.once)(u.cd=u.cd||{})[id]=99;
  const anim=!u.cast&&MON_SHEET[u.cls]&&MON_SHEET[u.cls].abil&&MON_SHEET[u.cls].abil[id];/* e.g. the Frost Wolf's howl */
  const land=!u.cast&&MON_SHEET[u.cls]&&MON_SHEET[u.cls].land&&MON_SHEET[u.cls].land[id];/* e.g. the Sand Worm surfacing after Burrow */
  pop(u,a.n,'heal');if(anim)await sheetPlay(u,anim,!!land);else{const tw=castPng(u,'castup')||castPng(u,id+'-windup')?{x:tx,y:ty}:null;if(tw)mapPose(u,'windup',tw);await sleep(D(350));if(tw){mapPose(u,'swing',tw);await sleep(D(220))}}
  if(a.rescue){const t=byId(rescPick);rescPick=null;if(t&&t.hp>0){t.x=tx;t.y=ty;pop(t,'Rescued','heal');sfx('move');render();await sleep(D(250))}}
  if(a.wall){(state.ice=state.ice||{});for(const[x,y]of shapeTiles(u,id,tx,ty))if(!unitAt(x,y)&&ter(x,y).c<99)state.ice[key(x,y)]=a.wall;sfx('ice');render();await sleep(D(250))}
  else if(a.fwall){(state.fire=state.fire||{});const ts=shapeTiles(u,id,tx,ty).filter(([x,y])=>ter(x,y).c<99);for(const[x,y]of ts)state.fire[key(x,y)]=a.fwall;mapPose(u,'swing',{x:tx,y:ty});sfx('fire');await TILE_FX.fire(ts,u);render();await sleep(D(200))}
  else if(a.acid){const ts=shapeTiles(u,id,tx,ty).filter(([x,y])=>ter(x,y).c<99),pool='p'+(run&&run.uid?run.uid++:Date.now());(state.acid=state.acid||{});for(const[x,y]of ts)state.acid[key(x,y)]={t:a.acid,p:pool};sfx('poison');acidTick();/* enemies it lands on are Poisoned straight away */render();await sleep(D(250))}
  else if(a.side==='tile'){stepSfx(u,tx,ty);u.x=tx;u.y=ty;render();await sleep(D(250));if(land)sheetPlay(u,land);if(a.dmg){sfx('earth');shake()}/* only a move that slams down shakes (Leap, Burrow); Bound just lands */if(id==='leap'){const p=tileTop(tx,ty,vhOf(tx,ty));fxPlay(FX.shockwave,p.x,p.y+TH/2,{k:1.7})}/* the landing's shockwave ring */}
  /* Charge: run up next to the target first (the free tile beside it nearest the charger) */
  if(a.leapTo){const t=unitAt(tx,ty);if(t&&man(u,t)>1){const p=leapLand(u,t);
    if(p){stepSfx(u,p.x,p.y);u.x=p.x;u.y=p.y;render();await sleep(D(250));sfx('earth');shake();await sleep(D(120))}}}/* Heroic Leap: up and over, landing beside the target */
  if(a.charge){const t=unitAt(tx,ty);if(t&&man(u,t)>1){const p=chargeLand(u,t);
    if(p){stepSfx(u,p.x,p.y);u.x=p.x;u.y=p.y;render();await sleep(D(200))}}}
  if(a.tfx){if(!anim)mapPose(u,'swing',unitAt(tx,ty)||{x:tx,y:ty});await TILE_FX[a.tfx](shapeTiles(u,id,tx,ty),u)}/* a sheet monster keeps its own ability pose */
  const{foes,allies}=abHits(u,id,tx,ty),w=abWeapon(u,a),killed=[];if(a.shake){shake();sfx('earth')}/* Roar: the screen shakes */let exp=0,elSnd=a.snd||(a.mag?(/^frost/.test(id)?'ice':hitSfx(w,true)):null);
  /* damage */
  for(const t of foes){
    const ranged=a.mag||man(u,t)>1&&a.side!=='tile'&&!a.leapTo;/* Leap's slam (and Heroic Leap's strike) is melee, even on a diagonal */let landed=true;if(!a.dmg){/* status only: still has to hit */if(a.st){landed=(rn()+rn())/2<abVs(u,id,t).hit;if(!landed){sfx('miss');pop(t,'Miss','miss');mapPose(t,'dodge',u);await sleep(D(220));mapPose(t,'idle')}}}
    else{const V=abVs(u,id,t),n=V.n;let total=0,hits=0;
      for(let k=0;k<n&&t.hp>0;k++){if(MON_ATK[u.cls]){if(elSnd!==false)sfx(MON_ATK[u.cls]);elSnd=false}/* its own voice, once per move */else if(a.mag||a.snd){sfx(elSnd);elSnd=null}else sfx(ranged?'arrow':hitSfx(w,false));if(a.fx){if(!k||a.dbl)await a.fx(u,t)}else if(anim){if(!k&&uEls[u.id]){sheetFit(uEls[u.id].firstChild,`sheet:${u.cls}:${anim[anim.length-1]}`,u.sz);await sleep(D(160))}}/* its own frames (Stone Gaze's red eyes): no spit or swing */else if(ranged&&(a.shape||'one')==='one'||!ranged)await swingAt(u,t,w,false,ranged);else mapPose(u,'swing',t);
        if((rn()+rn())/2<V.hit){const cr=a.crit&&rn()*100<V.c.crit;/* Storm of Steel: each cut can crit (×3) */if(cr)pop(t,'Critical!','crit');const d=Math.min(cr?V.dmg*3:V.dmg,t.hp);t.hp-=d;total+=d;hits++;if(a.leech&&d>0){const lh=Math.min(d,u.maxhp-u.hp);if(lh>0){u.hp+=lh;pop(u,'+'+lh,'heal')}}/* Leech: heals for what it dealt */sfx('hit');pop(t,'-'+d,'dmg');flash(t);if(a.mag)hitBurst(u,t,EL_COL[a.el]||'#c8b8ff',a.el)}else{sfx('miss');pop(t,'Miss','miss');mapPose(t,'dodge',u)}
        await sleep(D(n>1?160:220));mapPose(u,'idle');mapPose(t,'idle');render();await sleep(D(n>1?60:110))}
      /* a hit for 0 still lands, so on-hit effects (Stone Gaze, statuses, poison) still apply */
      landed=hits>0;
      if(total&&has(u,'siphon')&&a.el==='dark'){const h=Math.min(Math.ceil(total/4),u.maxhp-u.hp);if(h){u.hp+=h;pop(u,'+'+h,'heal')}}
      exp+=expFor(u,t,total>0,t.hp<=0);
      if(total&&(a.el||abWeapon(u,a).el)==='fire')t.scorched=1;
      if(t.hp>0&&landed&&a.push){/* a hit that lands pushes, even if armour soaks the damage */pushUnit(u,t,a.push);render();await sleep(D(250))}
      if(a.chain&&t.hp>0||a.chain){let prev=t;for(const c of chainTo(u,id,t)){const V2=abVs(u,id,c,a.chain[1]);sfx('thunder');await arcFx(prev,c);prev=c;
        if((rn()+rn())/2<V2.hit){const d=Math.min(V2.dmg,c.hp);c.hp-=d;pop(c,'-'+d,'dmg');flash(c);exp+=expFor(u,c,true,c.hp<=0);if(c.hp<=0)killed.push(c)}else pop(c,'Miss','miss');render();await sleep(D(260))}}
      if(t.hp<=0){killed.push(t);continue}}
    if(a.st&&landed&&t.hp>0&&!stImmune(t,a.st[0])&&(!a.st[2]||rn()<a.st[2]*100)){addSt(t,a.st[0],a.st[1],u);if(STATUS[a.st[0]].bad)sfx(a.st[0]==='chill'?'slow':'debuff');pop(t,STATUS[a.st[0]].n,'crit');await sleep(D(200))}
    if(a.psn&&landed&&t.hp>0&&!(t.team==='p'&&M('soup'))){t.psn=3;sfx('poison');poisonFx(t);pop(t,'Poisoned','crit');await sleep(D(200))}
    if(a.stone&&landed&&t.hp>0&&!stImmune(t,'stone')&&rand()<a.stone){t.stone=1;pop(t,'Stone!','crit');sfx('earth');toast(`${t.name} is turned to stone and loses ${t.team==='p'?'their':'its'} next turn`);await sleep(D(200))}
    if(!a.dmg)exp+=10;
  }
  /* counters (on, as a test): a single-target damaging ability can be answered with one strike, if the target is still standing,
     isn't stone or a wall, and has a weapon that reaches the user (a sword can't answer from 2 away, a bow can). */
  if(ABIL_COUNTER&&a.dmg&&(a.shape||'one')==='one'&&foes.length===1&&u.hp>0){const t=foes[0],dl=t.hp>0&&!t.stone&&!t.wall&&t.team!==u.team?wpnsAt(t,man(t,u),u):[];
    if(dl.length){const di=dl[0],dw=IT[t.items[di].k],ui=eqIdx(u),C=calc(t,dw,u,ui>=0?IT[u.items[ui].k]:null,{init:u,phase});
      await sleep(D(200));await swingAt(t,u,dw,false,man(t,u)>1);
      if((rn()+rn())/2<C.hit){const cr=rn()<C.crit,d=Math.min(cr?C.dmg*3:C.dmg,u.hp);if(cr)pop(u,'Critical!','crit');u.hp-=d;sfx('hit');pop(u,'-'+d,'dmg');flash(u);
        if(u.hp<=0&&u.team==='p'&&R('phoenix')&&!run.phx){u.hp=Math.min(10,u.maxhp);run.phx=1;pop(u,'Phoenix!','heal');sfx('heal');toast(`The Phoenix Feather saves ${u.name}`)}}
      else{sfx('miss');pop(u,'Miss','miss');mapPose(u,'dodge',t)}
      if(t.items[di].u<99)t.items[di].u--;await sleep(D(220));mapPose(t,'idle');mapPose(u,'idle');render()}}
  /* Vortex: the surviving enemies in the area are pulled towards the centre, nearest first */
  if(a.pull){for(const t of foes.filter(t=>t.hp>0).sort((p,q)=>man(p,{x:tx,y:ty})-man(q,{x:tx,y:ty})))if(t.x!==tx||t.y!==ty)pushUnit({x:2*t.x-tx,y:2*t.y-ty},t,a.pull);render();await sleep(D(250))}
  /* ice abilities freeze any water they cover for 3 turns: walkable Frozen Lake */
  if(a.shape&&(a.el==='ice'||/ice|frost/i.test(id))&&freezeWater(shapeTiles(u,id,tx,ty))){sfx('ice');render();await sleep(D(200))}
  /* healing, buffs, cures (casters raise their staff: the swing pose) */
  const posed=allies.length&&u.cast&&!a.dmg&&buffPose(u);if(posed){mapPose(u,posed,allies.find(t=>t!==u)||u);await sleep(D(260))}
  for(const t of allies){
    if(a.heal||a.healPct||a.healFlat){const h=Math.min(healAmt(u,id,t),t.maxhp-t.hp);if(h){t.hp+=h;pop(t,'+'+h,'heal');healFx(t)}exp+=12}
    if(a.cure){let c=0;if(t.st)for(const k of Object.keys(t.st))if(STATUS[k]&&STATUS[k].bad){delete t.st[k];c=1}if(t.psn){t.psn=0;c=1}if(t.stone){t.stone=0;c=1}if(c){pop(t,'Cured','heal');exp+=6}}
    if(a.give){addSt(t,a.give[0],a.give[1],u);pop(t,STATUS[a.give[0]].n,'heal');exp+=6}
    if(a.encore){t.acted=false;pop(t,'Encore!','heal');exp+=10}
  }
  if((a.heal||a.healPct||a.healFlat||a.give||a.cure||a.encore)&&id!=='cover')sfx('heal');/* Cover: no heal chime */
  for(const[k,n]of a.self||[]){addSt(u,k,n,u);pop(u,STATUS[k].n,'heal')}
  render();if(posed){mapPose(u,posed,allies.find(t=>t!==u)||u);setTimeout(()=>mapPose(u,'idle'),D(550))}/* staff still raised while the cross plays */await sleep(D(300));
  /* defeated enemies: relic heal, drops and gold, as in a normal fight */
  for(const o of new Set(killed)){if(R('fang')&&u.hp>0){const h=Math.min(5,u.maxhp-u.hp);if(h){u.hp+=h;pop(u,'+'+h,'heal')}}
    for(const it of o.items.filter(i=>i.d)){(state.loot=state.loot||[]).push(it.k);sfx('item');notify(`${IT[it.k].n} dropped`,'Added to the spoils: choose who takes it after the fight.',icon(it.k))}
    if(o.team==='e'&&!o.summon)dropGold()}
  /* any ability earns at least the base EXP (walls and leaps used to give none) */
  if((a.el==='fire'||a.fwall)&&state.acid)acidBoom(shapeTiles(u,id,tx,ty));/* fire sets off an acid pool */
  const wasted=(a.side==='foe'||a.dmg)&&!foes.length;/* an attack that caught no enemy earns no EXP */
  if(u.team==='p'&&u.hp>0&&!wasted){const g=gainExp(u,Math.min(100,Math.round(Math.max(10,exp)*EXP_RATE*(R('tome')?1.5:1)*(has(u,'quickStudy')?2:1))));await showExp(u,g);if(g&&g.gains)await levelUp(u,g)}
  for(const o of foes)haloSave(o);
  for(const o of foes)if(o.team==='p'&&o.hp<=0&&R('phoenix')&&!run.phx){o.hp=Math.min(10,o.maxhp);run.phx=1;pop(o,'Phoenix!','heal');sfx('heal');toast(`The Phoenix Feather saves ${o.name}`)}
  state.units=state.units.filter(o=>o.hp>0);busy=false;render();checkEnd();
}
/* Tumble: a free 2-tile move that ignores height, then back to the command menu */
function tumbleSet(u){const s=new Set([key(u.x,u.y)]);for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const x=u.x+dx,y=u.y+dy;if(Math.abs(dx)+Math.abs(dy)>2||!inB(x,y))continue;if(!unitAt(x,y)&&mcost(u,x,y)<99)s.add(key(x,y))}return s}

/* ---- phase hooks ---- */
/* a battle starts: full MP, no cooldowns or statuses */
function abReset(us){for(const u of us){u.mp=mpMax(u);u.cd={};u.st={};delete u.lastEl}}
/* your phase starts: MP back, cooldowns tick, your buffs fade, burns hurt, stunned units sit out */
/* an ice area move aimed here would freeze some water (so it can be aimed at water with no enemy in it) */
const freezes=(u,id,x,y)=>{const a=ABIL[id];return!!(a.shape&&(a.el==='ice'||/ice|frost/i.test(id))&&shapeTiles(u,id,x,y).some(([wx,wy])=>TER[MAP[wy][wx]].k==='water'&&!(state.frz&&state.frz[key(wx,wy)])))};
function freezeWater(ts){let n=0;for(const[x,y]of ts)if(TER[MAP[y][x]].k==='water'){(state.frz=state.frz||{})[key(x,y)]=3;n++}return n}
function abPlayerStart(){if(state.frz)for(const k in state.frz){const[x,y]=k.split(',').map(Number);if(--state.frz[k]<=0){if(unitAt(x,y))state.frz[k]=1;/* stays frozen while someone stands on it */else delete state.frz[k]}}
if(state.ice)for(const k in state.ice)if(--state.ice[k]<=0)delete state.ice[k];if(state.fire)for(const k in state.fire)if(--state.fire[k]<=0)delete state.fire[k];if(state.acid)for(const k in state.acid)if(--state.acid[k].t<=0)delete state.acid[k];for(const u of state.units)if(u.team==='p'){if(mpMax(u))u.mp=Math.min(mpMax(u),(u.mp||0)+MP_REGEN);for(const k in u.cd||{})if(u.cd[k]>0)u.cd[k]--}
  tickSt('p','start');burnTick('p');for(const u of state.units)if(u.team==='p'&&hasSt(u,'stun')){u.acted=true;pop(u,'Stunned','miss')}}

/* ---- the Abilities menu, aiming and the forecast ---- */
let abSel=null,abT=null,aimSet=null;
const SHAPE_N={one:'',cross:'Cross',area:'3×3 area',burst1:'Around the user',burst2:'Within 2 of the user',burst5:'5×5 round the user',pierce:'2 tiles in a line',cone:'Cone, 4 tiles'};
function abCostTxt(u,id){const a=ABIL[id];return a.mp?`${abCost(u,id)} MP${a.once?' · once':''}`:`CD ${abCd(u,id)}`}
function abRangeTxt(u,id){const a=ABIL[id];if(a.side==='self')return SHAPE_N[a.shape]||'Self';const r=abRange(u,id);return`Rng ${r[0]===r[1]?r[0]:r[0]+'–'+r[1]}${a.shape&&a.shape!=='one'?' · '+SHAPE_N[a.shape]:''}`}
function mpLine(u){const m=mpMax(u);return m?`<div class="mpl"><span class="bar"><i style="width:${(u.mp||0)/m*100}%"></i></span><span>${u.mp||0}/${m} MP</span></div>`:''}
function stChips(u){const l=stList(u).map(k=>[STATUS[k].n,STATUS[k].d,STATUS[k].bad,u.st[k].n]);if(u.sleep)l.push(['Waiting',`Holding position: won't move or attack until one of your units comes within ${SLEEP_RANGE} tiles of its group, or one of them is hurt.`,0,1]);if(u.injured)l.push(['Injured','Fell once this run: −5 max HP, −1 Move, −1 Str or Mag, −1 Spd for the rest of the run. Falling again is final.',1,1]);if(u.psn)l.push(['Poison','Takes 2 damage at the start of each of its turns (never below 1 HP). A Salve cures it.',1,u.psn]);if(u.stone)l.push(['Stone','Skips its next turn and can’t counter.',1,1]);if(state&&state.units&&state.units.includes(u)&&u.hp>0&&!hasSt(u,'chill')&&zoc(u))l.push(['Pinned','Started next to an enemy: −1 Move this turn. Doesn’t stack with Slow (the bigger penalty applies). Slippery and Outrider ignore it.',1,1]);
  return l.length?`<div class="stc">${l.map(([n,d,bad,t])=>`<span class="st ${bad?'bad':'good'}" data-tip="${d}" tabindex="0">${n}${t>1&&t<50?' '+t:''}</span>`).join('')}</div>`:''}
/* the list of a unit's abilities (floating menu) */
function abList(u){
  return`<div class="abl"><div class="abl-h"><b>Abilities</b>${mpMax(u)?`<span>${u.mp||0}/${mpMax(u)} MP</span>`:''}</div>${abilOf(u).map(id=>{const a=ABIL[id],why=abBlock(u,id);
    return`<button type="button" class="ab${why?' off':''}" data-act="ab:${id}"${why?' disabled':''}><span class="abn">${a.n}<i>${abCostTxt(u,id)}</i></span><span class="abr">${abRangeTxt(u,id)}${a.free?' · Free':''}</span><span class="abd">${why?`<em>${why}.</em> `:''}${a.d}</span></button>`}).join('')}
    <button type="button" data-act="menu">Back</button></div>`;
}
/* the forecast for an aimed ability */
function abForecast(u,id,tx,ty){
  const a=ABIL[id],{foes,allies}=abHits(u,id,tx,ty),rows=[];
  for(const t of foes){let txt='';if(a.dmg){const V=abVs(u,id,t),tot=V.dmg*V.n;txt=`<b>${V.dmg}${abBonus(u,id,V)}${V.n>1?' ×'+V.n:''}</b> dmg · <b>${V.hit}%</b> · ${t.hp}→${Math.max(0,t.hp-tot)} HP${V.eff?' · <span class="effv">Effective</span>':''}`;
      if(a.chain)txt+=` · jumps to ${chainTo(u,id,t).map(c=>`${c.name} (${abVs(u,id,c,a.chain[1]).dmg})`).join(', ')||'nobody'}`;if(a.push)txt+=canPush(t)?` · push ${a.push}`:' · can’t be pushed';if(a.pull)txt+=canPush(t)?' · pulled in':' · can’t be moved'}
    if(a.st)txt+=`${txt?' · ':''}${STATUS[a.st[0]].n}${a.st[2]?` (${a.st[2]*100}%)`:''}${a.dmg?'':` · <b>${abVs(u,id,t).hit}%</b>`}`;if(!txt)continue;rows.push(`<div class="abf-r"><span class="ec">${t.name}</span>${txt}</div>`)}
  for(const t of allies){let txt='';if(a.heal)txt=`+<b>${healAmt(u,id,t)}</b> HP → ${t.hp+healAmt(u,id,t)}/${t.maxhp}`;if(a.cure){const c=[...stList(t).filter(k=>STATUS[k].bad).map(k=>STATUS[k].n),...(t.psn?['Poison']:[]),...(t.stone?['Stone']:[])];if(c.length)txt+=`${txt?' · ':''}cures ${c.join(', ')}`;else if(!a.heal)txt='nothing to cure'}if(a.give)txt+=`${txt?' · ':''}${STATUS[a.give[0]].n}`;if(a.encore)txt+=t.acted?'acts again this turn':'hasn’t acted yet';if(!txt&&!a.heal)continue;rows.push(`<div class="abf-r"><span class="pc">${t.name}</span>${txt||'–'}</div>`)}
  for(const[k]of a.self||[])rows.push(`<div class="abf-r"><span class="pc">${u.name}</span>${STATUS[k].n}: ${STATUS[k].d}</div>`);
  if(a.side==='tile'&&!a.wall&&!a.fwall&&!a.acid)rows.unshift(`<div class="abf-r"><span class="pc">${u.name}</span>leaps here</div>`);
  if(a.rescue&&byId(rescPick))rows.push(`<div class="abf-r"><span class="pc">${byId(rescPick).name}</span>is pulled here</div>`);
  if(a.tumble)rows.push(`<div class="abf-r"><span class="pc">${u.name}</span>moves up to 2 tiles, then can still act</div>`);
  return`<div class="ufc-h"><span class="pc">${u.name}</span><b class="abfn">${a.n}</b><span class="abfc">${abCostTxt(u,id)}</span></div>${rows.join('')||'<div class="abf-r">Nobody is in the area.</div>'}
    <div class="ufc-b"><button class="go" type="button" data-act="abuse">Use</button><button type="button" data-act="abil">Back</button></div>`+(a.dmg?devPanel(foes.map(t=>{const V=abVs(u,id,t);return devBreak(u,t,V.c,{n:a.n,m:V.m,flat:a.flat,dmg:V.dmg,hit:V.hit,hitAdd:a.sure?0:(a.hit||0)+ABIL_HIT,sure:a.sure,hits:a.hits||1})})):'');
}
/* the panel and floating menu for the 'abil' and 'aim' states */
function abPanel(u){
  if(ui==='abil')return{h:card(u)+'<p class="hint">Choose an ability.</p>',fm:abList(u)};
  const a=ABIL[abSel];
  if(abT)return{h:card(u)+`<p class="hint">${a.n}: click the same tile again, or press Use.</p>`,fm:abForecast(u,abSel,abT.x,abT.y)};
  return{h:card(u)+`<p class="hint">${a.n}: ${a.rescue?(rescPick?'click a free tile next to '+u.name:'click an ally up to 3 away'):a.wall||a.fwall||a.acid?'click where to put it':a.side==='tile'?'click a tile to leap to':a.aim==='dir'?'click a direction next to '+u.name:a.side==='ally'?'click an ally':a.aim==='any'?'click where to aim it':'click a target'}.</p>`,fm:`<div class="acts"><button type="button" data-act="abil">Back</button></div>`};
}
/* the tiles to light up while aiming: range (aimSet) and the area of the chosen tile */
function abTileCls(k){if(ui!=='aim'||!abSel)return null;const a=ABIL[abSel],out=[];
  if(aimSet&&aimSet.has(k))out.push(a.side==='ally'?'hl':'atk');
  /* aimed by direction (Valiant Thrust, Overrun): light every tile each direction would hit, not just the first */
  else if(a.aim==='dir'&&aimSet&&!abT){const u=byId(sel);if(u&&[...aimSet].some(t=>{const[x,y]=t.split(',').map(Number);return shapeTiles(u,abSel,x,y).some(([sx,sy])=>key(sx,sy)===k)}))out.push('atk')}
  if(abT){const u=byId(sel);if(u&&shapeTiles(u,abSel,abT.x,abT.y).some(([x,y])=>key(x,y)===k))out.push('tg','cur');if(a.side!=='self'&&k===key(abT.x,abT.y))out.push('cur')}
  return out}
/* actions: open the list, pick an ability, use it */
async function abAct(u,a){
  if(a==='abil'){abSel=null;abT=null;aimSet=null;ui='abil';render();return}
  if(a.startsWith('ab:')){const id=a.slice(3);if(abBlock(u,id))return;abSel=id;rescPick=null;const A=ABIL[id];
    if(A.tumble){if(A.cd)(u.cd=u.cd||{})[id]=A.cd;abSel=null;moveSet=tumbleSet(u);fringe=new Set();u.tumbled=1;ui='move';sfx('select');render();return}
    aimSet=aimTiles(u,id);abT=A.side==='self'?{x:u.x,y:u.y}:null;ui='aim';sfx('select');render();return}
  if(a==='abuse'&&abSel&&abT){const id=abSel,t=abT,still=stillAt(u);commit();abSel=null;abT=null;aimSet=null;clearSel();ui='idle';await useAbility(u,id,t.x,t.y);if(over)return;
    if(ABIL[id].free&&u.hp>0){u.acted=false}if(still&&u.acted){afterAct(u,still);return}saveGame();promptEnd();render();return}
}
function abTap(x,y){const k=key(x,y),u=byId(sel);if(!aimSet||!aimSet.has(k)){if(ABIL[abSel].side==='self')return;abT=null;rescPick=null;ui='abil';render();return}
  if(ABIL[abSel].rescue&&!rescPick){const t=unitAt(x,y);if(t){rescPick=t.id;aimSet=rescueTiles(u,t);abT=null;sfx('select');render()}return}/* Rescue: the ally first, then where it lands */
  if(abT&&abT.x===x&&abT.y===y){act('abuse');return}abT={x,y};sfx('select');render()}
