# The Crystal Vanguard: characters

The cast, by when they can join. First names only for now. Kits are first drafts to react to.

- **Starting roster:** base classes you pick your opening squad from. Whoever you don't pick can still turn up later in the run.
- **After Act 1:** characters who join already in an advanced class.
- **Event only:** joins through one specific event.
- **Found during the run:** recruited from recruit stops, the caged-traveller event and the tavern, plus any starting-roster characters you didn't pick.

## How they join a run

- **The Crossroads:** 5 starting-roster characters picked at random each run (6 with the draft unlock); there's no guaranteed Mender. Take 3.
- **Recruit stops, the caged traveller and the tavern:** offer cast characters who haven't joined yet, all equally likely. Anyone offered earlier in the act is held back until there aren't enough new faces to fill the offer.
- **Lysander:** joins only through his event, The Wandering Minstrel.
- **Act 2:** as it begins, a second Crossroads: two of the advanced characters wait by the fire and you take one. From then on they're in the recruit and tavern pools too.
- **Once a run:** each character joins at most once a run.
- **Weapons:** each character only ever wields the weapon type they start with (swords, daggers, axes, spears, bows, sigils or staves), including after they ascend. Daggers (Rook) are their own type. Maelis starts with a staff and the Dawn Sigil, so she wields both. They keep their weapon when they ascend, with one exception: Crusaders are given a holy sword alongside their staff or charm.
- **Ascensions:** each character has one (cut back from two, Nov 2026, to keep the art manageable). Characters without one (Kaya, Celestine, Zwei) join already advanced, after Act 1.
- **Sprites:** every character has hand-drawn PNGs in `art/cast/<id>/`; an ascension without its own uses the base class's.



## How kits work

- **Signature kit:** each character has 1 passive and 3 abilities that belong to them alone.
- **Learned skills:** skill rewards let a unit learn skills from its role list during the run; no limit.
- **Costs:** spells cost **MP**, physical skills have a **cooldown (CD)** in turns. MP starts full and refills slowly (starting numbers: casters 20–30 MP, everyone else 0–10, +2 MP a turn).
- **Damage:** a multiple of the unit's normal attack power (Str or Mag + weapon Mt, with height, effectiveness and relics), e.g. "1.5×". Defence or Resistance is subtracted afterwards. Abilities aren't countered. Heals are a multiple of (Mag + 5).
- **In the game so far:** the 9 starting-roster characters and Lysander have their kits (the Abilities button in the command menu). Their passive replaces the random personal skill. The others still have a random personal skill for now.

### Shapes

| Shape | Meaning |
|---|---|
| Single | One target in range |
| Line N | N tiles in a straight line from the user |
| Pierce 2 | The adjacent tile and the one behind it |
| Cross | A plus shape: the target tile and the 4 next to it |
| Area r1 / r2 | Every tile within 1 or 2 of the target tile |
| Cone 3 | Widening in front of the user, 3 tiles deep |
| Arc | The 3 tiles in front of the user |
| Burst | Area around the user |
| Tile | Places or changes something on a tile |

### Status effects (kept light)

| Status | Effect |
|---|---|
| Poison | 2 damage a turn for 3 turns |
| Burn | 2 damage a turn for 2 turns; ends on water |
| Slow | −2 Move |
| Root | Can't move (can still act) |
| Stun | Skips their next turn |
| Blind | −20 Hit |
| Weak | Deals 30% less damage |
| Guard (buff) | Takes 30% less damage |

Creatures can be immune to some of these, shown on their info panel.

## Starting roster

Each base class ascends into one or two advanced classes at Lv 5.

| Name | Class | Ascends into | Gender |
|---|---|---|---|
| Kili | Archer | Sniper | M |
| Vaar | Brawler | Berserker | M |
| Morrigan | Cultist | Witch | F |
| Yvaine | Ice Mage | Frostlord | F |
| Drecken | Elemental Mage | Stormlord | M |
| Aldric | Knight | Juggernaut | M |
| Maelis | Mender | Saint | F |
| Rook | Rogue | Assassin | M |
| Rhyn | Shieldmaiden | Valkyrie | F |
| Arthur | Cavalier | Warlord | M |
| Jun | Swordsman | Swordmaster | M |
| Raptor | Fighter | Hero | M |

### Kili: Archer
![Kili](visuals/cast/kili.png)

A poacher's son who has never missed a meal or a deer. Cheeky, and the one who climbs everything.
- **Ascends into:** Sniper.
- **Look:** green leathers, feather headdress, longbow.
- **Passive: Keen Eye.** +20 Hit, and her target's terrain gives no Avoid.
- **Aimed Shot** (single, range 2–5 · CD 2): 1.5× Str, as accurate as a normal attack.
- **Pinning Arrow** (single · CD 3): 0.8× Str, and the target can’t move for 2 turns (Root).
- **Volley** (area r1 at range 3–5 · CD 4): 0.7× Str to everything in the area.

### Vaar: Brawler
![Vaar](visuals/cast/vaar.png)

A village blacksmith from the northern fjords who fights barehanded because he won't take a weapon to war. Gentle giant.
- **Ascends into:** Berserker.
- **Look:** Nordic axeman, blue tattoos, earthy browns; a big two-headed axe over his shoulder as a Berserker.
- **Passive: Outlander.** +1 Skl and +1 Spd while no ally is next to him.
- **Shove** (single, adjacent · CD 2): 0.8× Str and push 1. Into a wall or unit: 3 more damage; into water, mud, magma or the void: 10.
- **Flurry** (single, adjacent · CD 3): 3 hits of 0.5× Str.
- **Leap** (tile, range 3, ignores height · CD 4): lands with 1.2× Str in area r1.

### Morrigan: Cultist
![Morrigan](visuals/cast/morrigan.png)

A witch-hunter's daughter who took up the dark arts to hunt the blight instead. Cold, and fiercely loyal once won over.
- **Ascends into:** Witch.
- **Look:** scarlet hair, crimson cultist robes, casts from her hand.
- **Passive: Siphon.** Her dark spells heal her for 25% of the damage they deal.
- **Drain Touch** (single, adjacent · 4 MP): 1.2× Mag.
- **Hex** (single, range 3 · 5 MP): Weak for 2 turns.
- **Vortex** (5×5 diamond, range 4 · 7 MP): 0.4× Mag to every enemy within 2 tiles of the target tile, then they're all pulled 1 tile towards the centre (nearest first). Sets up area attacks.
- **Dark Pulse** (burst r1 · 10 MP): 1.0× Mag to every adjacent enemy.

### Yvaine: Ice Mage
![Yvaine](visuals/cast/yvaine.png)

A court magician's apprentice who walked out when her master started making weapons for the war. Curious and methodical. Works in frost.
- **Ascends into:** Frostlord.
- **Look:** dress and formal cloak, casts from her hand.
- **Weapon:** Frost Sigil. Only Yvaine can wield ice sigils.
- **Passive:** none yet (keeps a random skill).
- Every attack spell Slows (−2 Move).
- **Ice Shard** (single, range 3 · 4 MP): 1.0× Mag and Slow.
- **Frost Wave** (cone 3 · 7 MP): 0.9× Mag and Slow.
- **Blizzard** (3×3 at range 3 · 10 MP): 0.7× Mag and Slow to every enemy in it.
- **Ice Shield** (ally or self, range 3 · 5 MP): +3 Def for 3 turns.
- **Frost Wall** (3 tiles in a row, range 3 · 8 MP): the tiles freeze into ice walls for 2 enemy turns. Enemies can't move through them; allies can.

### Drecken: Elemental Mage
![Drecken](visuals/cast/drecken.png)

Bio to come.
- **Ascends into:** Stormlord.
- **Look:** dark storm-grey robes and cape, yellow sash, casts from his hand; lightning down the robe as a Stormlord.
- **Weapon:** Storm Sigil. Only Drecken can wield lightning sigils (Thunder Sigil from the armoury, Heaven's Bolt; the Storm Spire event is his).
- **Passive: Lightning Strikes Twice.** With a lightning sigil: +3 Spd when checking for a double attack, but his second strike deals 0.8×.
- **Spark** (single, range 3 · 4 MP): 1.0× Mag, 15% chance to Stun.
- **Chain Lightning** (single, range 4 · 9 MP): 1.0× Mag, then bounces up to 2 times, each to an enemy within 2 tiles of the last one hit, at 0.6×.
- **Thunderclap** (5×5 round him · 10 MP): 1.1× Mag to every enemy within 2 tiles (a 5×5 square), 30% chance to Stun each.

### Aldric: Knight
![Aldric](visuals/cast/aldric.png)

A landless knight whose lord sold his oath to the war. Earnest, and still believes in chivalry.
- **Ascends into:** Juggernaut.
- **Look:** heavy armour in red and gold, lance and kite shield; a tower shield as a Juggernaut.
- **Passive: Plate.** Physical hits deal 2 less damage to him; −1 Jump.
- **Sunder** (single, adjacent · CD 2): 1.2× Str, and the target has −3 Def for 2 turns.
- **Valiant Thrust** (pierce 2 · CD 3): 1.0× Str to both tiles.
- **Cover** (single ally, adjacent · CD 3): until his next turn, attacks on that ally hit him instead.

### Maelis: Mender
![Maelis](visuals/cast/maelis.png)

A hospice nun who has sat with too many dying soldiers. Calm, with gallows humour.
- **Ascends into:** Saint.
- **Look:** white gown and shawl, gold staff.
- **Passive: Last Light.** Her heals restore 50% more on allies below half HP.
- **Smite** (single enemy, range 2 · 3 MP): 0.6× Mag light damage. Placeholder animation.
- **Mend** (single ally, range 3 · 4 MP): heals 1.2× Mag.
- **Purify** (single ally, range 3 · 3 MP): cures every bad status, Poison and Stone included.
- **Circle of Rest** (cross · 8 MP): heals 0.8× Mag and cures statuses.
- **Sanctuary** (area r1 · 10 MP): Guard on all allies in the area.

### Rook: Rogue
![Rook](visuals/cast/rook.png)

A street thief working off a debt to Ithren. Quick-mouthed and not as selfish as he pretends.
- **Ascends into:** Assassin.
- **Look:** dark leathers, wrapped hands, jagged twin daggers.
- **Passive: Slippery.** Can move through enemy tiles, and can't be Rooted.
- **Flanking Strike** (single, adjacent · CD 2): 1.0× Str, 1.5× when another ally is next to the target (flanking).
- **Smoke Bomb** (burst r1 · CD 4): Blinds enemies in the area; allies in it get +30 Avoid for 1 turn.
- **Tumble** (self · CD 2): move up to 2 more tiles, ignoring height; doesn't use his action.

### Rhyn: Shieldmaiden
![Rhyn](visuals/cast/rhyn.png)

A city guardswoman who deserted rather than march on the neighbouring kingdom. Steady, dry and protective.
- **Ascends into:** Valkyrie.
- **Look:** olive outfit, sword and decorated shield; a pegasus as Valkyrie.
- **Passive: Heroic.** +2 damage while next to an ally.
- **Heroic Leap** (single, up to 3 away · CD 3): leaps up to 2 tiles over any height to land beside the target, 1.5× Str, effective against colossal foes (2×2 and 3×3 bosses).
- **Shield Bash** (single, adjacent · CD 2): 1.0× Str, push 1.
- **Challenge** (burst r2 · CD 3): enemies in range must target her next turn.
- **Hold the Line** (self · CD 4): Guard, and she can't be pushed until her next turn.

## Joins after Act 1

As Act 2 begins, two of these offer to join; the rest turn up in the recruit and tavern pools. All of them come already advanced, apart from Valen, who joins as a Swordsman and can still ascend to Swordmaster.

| Name | Class | Gender |
|---|---|---|
| Kaya | Horse Archer | F |
| Celestine | Paladin | F |
| Zwei | Mercenary | F |

### Celestine: Paladin
![Celestine](visuals/cast/celestine.png)

A templar whose order is preaching holy war. She came to prove them wrong.
- **Look:** mounted, white armour with blues, Holy Sword and kite shield.
- **Smite** (single, adjacent · 4 MP): 1.2× Str as light damage.
- **Lay on Hands** (single ally, adjacent · 8 MP): heals 1.5× Mag.
- **Consecrate** (burst r1 · 10 MP): for 3 turns these tiles heal allies 10% a turn and hurt Infernal creatures.


### Zwei: Mercenary
![Zwei](visuals/cast/zwei.png)

A sellsword from the southern deserts who fights for whoever pays, and right now that's Ithren. Blunt, and keeps her word to the coin.
- **Look:** white linen with a gold and lapis collar, a greatsword resting on her shoulder.
- **Passive: Paid in Full.** +2 Str for the rest of the fight after she defeats an enemy (stacks up to 3 times).
- **Heavy Swing** (arc · CD 2): 1.1× Str.
- **Overhead Cleave** (single, adjacent · CD 3): 1.6× Str, −15 Hit.
- **Second Wind** (self · CD 5): heals 30% of her max HP.

### Kaya: Horse Archer
![Kaya](visuals/cast/kaya.png)

A steppe rider with white-and-violet hair who trades arrows for passage. Laughs a lot, misses rarely.
- **Look:** leathers, Horse Bow, on a grey horse.
- **Weapon:** Horse Bow (8 Mt, 85 Hit, 2–3).
- **Passive: Parthian Shot.** Can move again after attacking, up to her remaining Move.
- **Running Shot** (single, range 2 · CD 2): 1.0× Str, then +2 Move this turn.
- **Twin Arrows** (single, range 2 · CD 3): 2 hits of 0.6× Str.
- **Harry** (single, range 2–3 · CD 3): 0.7× Str and −2 Move on the target.

## Event only

### Lysander: Minstrel
![Lysander](visuals/cast/lysander.png)

A travelling bard who joined for the songs he'll write about it. Vain, charming, and braver than he looks. Joins through The Wandering Minstrel event.
- **Look:** feathered cap, civilian clothes, lyre.
- **Passive: Audience.** Allies within 2 tiles of him get +10 Hit.
- **Song of Valour** (burst r2 · 6 MP): allies deal 20% more damage for 2 turns.
- **Lullaby** (cone 3 · 8 MP): 50% chance to Stun each enemy hit.
- **Encore** (single ally, range 3 · 15 MP, once per fight): an ally who has already acted acts again this turn.
- **Soothing Ballad** (burst r1 · CD 3): allies around him heal 0.6× Mag.
- **As a Bard:** Song of Valour becomes **Anthem of Valour** (30% more damage and +10 Hit for 2 turns), Lullaby costs 6 MP with a 65% Stun chance, and Soothing Ballad becomes **Soothing Hymn** (CD 2, heals 0.8× Mag and cures statuses).
- He carries a **Lyre**, which can't heal or attack, and he can't use staves: he only sings.

## Found during the run

Recruited from recruit stops, the caged-traveller event and the tavern, alongside any starting-roster characters you didn't pick. Classes can repeat (more than one archer or rider is fine).

| Name | Class | Ascends into | Gender |
|---|---|---|---|
| Arthur | Cavalier | Paladin or Warlord | M |
| Klaus | Pyromancer | Pyrolord | M |
| Seren | Summoner | Grand Summoner | F |

### Arthur: Cavalier
![Arthur](visuals/cast/arthur.png)

A hot-headed rider from a border garrison that fell to crystallised beasts. Rides first and asks later.
- **Ascends into:** Warlord.
- **Look:** green-tinted armour on a dark horse; horse armour and a jousting lance as a Warlord.
- **Passive: Mounted.** +2 Move, but can only climb 1 level at a time.
- **Charge** (line, up to 4 tiles, stops at the first enemy · CD 3): 0.8× Str plus 0.2× for every tile travelled, then push 1.
- **Lance Sweep** (arc · CD 2): 0.9× Str.
- **Run Through** (pierce 2 · CD 3): 1.1× Str to both tiles.

### Jun: Swordsman
![Jun](visuals/cast/jun.png)

A wandering swordsman from a mountain temple, working off his bar tab. Quiet, and very fast.
- **Ascends into:** Swordmaster.
- **Look:** blue Taoist robes, hair in a bun, sword held low; wristguards and lapels as a Swordmaster.
- **Passive: Iaido.** +10 Crit on the first strike of a fight he starts.
- **Asura Slash** (single, range 1–2 · CD 3): a cutting wave for 1.1× Str. Jun doesn't move.
- **Flowing Blade** (single, adjacent · CD 2): 3 cuts of 0.6× Str.
- **Counter Stance** (self · CD 3): Guard, and his counterattacks deal 1.3×, until your next turn.

### Klaus: Pyromancer
![Klaus](visuals/cast/klaus.png)

A lamplighter's son who set his first fire by accident and every one since on purpose. Cheerful, a little alarming.
- **Ascends into:** Pyrolord.
- **Look:** red robes with gold trim, fire in his hand; orange hem stripes as a Pyrolord.
- **Passive: Ember Heart.** His fire attacks have a 30% chance to Burn, and Burn he causes lasts 1 turn longer.
- **Fireball** (single, range 1–3 · 5 MP): 1.2× Mag, 50% chance to Burn.
- **Flame Wall** (3 tiles in a row up to 3 away · 8 MP): the tiles burn for 2 enemy turns; an enemy that moves through the fire or starts its turn in it takes 4 damage, which can kill.
- **Circle of Fire** (3×3 area up to 3 away · 8 MP): 0.9× Mag and Burn to every enemy in it.
- **Flame Burst** (around him · 7 MP): 1.0× Mag and Burn to every enemy next to him.
- **Meteor** (Pyrolord only; 3×3 area 2–5 away · 12 MP): 1.2× Mag and Burn to every enemy in it.

### Seren: Summoner
![Seren](visuals/cast/seren.png)

A spirit-speaker who bargained with something old to save her village. Gentle, but what follows her isn't.
- **Look:** long flowing teal robes and shawl, a tall leafy branch staff.
- **Passive: Bond.** Her familiar levels with her and returns at full HP each fight.
- **Summon Familiar** (summon, adjacent · 10 MP): calls her Spirit Frog (the same familiar in every region): wades through water, lashes its tongue from 1–2 tiles, and has **Acid Spit** (range 1–3 · CD 3: 1.0× damage and Poison). It can act on the turn it arrives.
- **Empower** (familiar · 6 MP): the familiar's next attack deals double damage.
- **Soul Swap** (familiar · 4 MP): she and the familiar swap places.
- **Ascends into Grand Summoner** (from Lv 5): +4 HP, +5 Mag, +2 Spd, +2 Luck, +2 Def, +4 Res; summons twice a fight instead of once and her familiar is 3 levels higher. Darker teal robes with a pale collar and a circlet.

### Raptor: Fighter
![Raptor](visuals/cast/raptor.png)

A farm boy who left home with a borrowed sword the day the beasts came. Eager, lucky, and better at this than anyone expected.
- **Ascends into:** Hero.
- **Weapons:** twin khopesh (swords); as a Hero he also gets an atlatl (throwing spears, range 1–2) and can use spears and lances as well as swords.
- **Look:** light armour in orange, two swords (new art to come from Rhi).
- **Passive: Twin Fangs.** Every attack is two strikes in a row.
- **War Cry** (burst r1 · CD 3): a crocodile's bellow; adjacent enemies are Weakened (30% less damage).
- **Storm of Steel** (single, adjacent · CD 3): four cuts at 0.6× Str; every cut can crit.
- **Whirlwind** (burst r1 · CD 3): 0.9× to every adjacent enemy (shared with Zwei).
- **Counter Stance** (self · CD 3): Guard, and his counters deal 1.3× until your next turn (shared with Jun).
- **Skills he can learn** (his own list, no tank skills): Swift Striker (+1 Spd per adjacent enemy, doubles at 3+), Ambush from the Reeds (+20 Avoid and +3 damage in shallow water, mud or mangroves), Flurry, Focus, Wolfsbane, Early Edge.

## Old / unused characters

Cut in November 2026 to cut back scope; their art is deleted. Kept here so their kits can come back later.

### Nyx: Assassin
Nyx isn't her real name. No past, and a contract on Ithren that she has chosen not to fulfil. Yet.
- **Look:** all in black, hood and face covering, jagged dagger.
- **Passive: Unseen.** Enemies won't target her if another unit is in reach.
- **Mark for Death** (single, range 4 · CD 4): the target takes 30% more damage from everyone for 2 turns.
- **Shadowstep** (tile behind an enemy within 4 · CD 3): teleports there.
- **Execute** (single, adjacent · CD 4): 1.0× Str, or 3.0× if the target is below 30% HP.

### Roark: Berserker
A grey-haired mercenary who drinks too much and fights better for it. Loud, and the tavern regulars love him.
- **Look:** grey hair and beard, scarred shoulder, red and grey, a big two-headed axe over his shoulder.
- **Passive: Fury.** +15 Crit while below half HP.
- **Cleave** (arc · CD 2): 1.0× Str.
- **Whirlwind** (burst r1 · CD 4): 1.1× Str to everyone adjacent.
- **Reckless Blow** (single, adjacent · CD 3): 1.8× Str, but he takes 25% more damage until his next turn.

### Valen: Swordsman
A noble fencing master whose student died to a crystallised beast. Proud and precise.
- **Ascends into:** Swordmaster.
- **Look:** long blonde hair, burgundy, tall boots, a fencer’s guard; wristguards and lapels as a Swordmaster.
- **Passive: Riposte.** His counters deal 1.2×.
- **Lunge** (2 tiles straight, strikes at the end · CD 2): 1.1× Str.
- **Disarm** (single, adjacent · CD 3): 0.7× Str and Weak.
- **Feint** (single, adjacent · CD 2): 0.6× Str, and the target has −30 Avoid for 1 turn.

### Kyul: Warlock
A gravedigger who learned to listen to what the dead still want. Soft-spoken, and the mist follows him.
- **Look:** black and green soul robes, hood and face covering, dark mist round his casting hand.
- **Passive: Soul Harvest.** When an enemy dies within 3 tiles, he restores 4 MP.
- **Soul Bolt** (single, range 4 · 5 MP): 1.2× Mag.
- **Wither** (area r1 at range 3 · 8 MP): 0.8× Mag and Weak.
- **Grasp of the Grave** (single, range 3 · 7 MP): 0.6× Mag and Root.

### Aletta: Mender
The tavern-keeper's niece, who patches up every brawler in the bar and is tired of doing it for free. Brisk and practical.
- **Ascends into:** Saint or Crusader.
- **Look:** green gown and pale shawl, a small nurse’s cap.
- **Passive: Field Dressing.** Allies she heals also lose one status effect.
- **Mend** (single ally, range 2 · 4 MP): heals 1.0× Mag.
- **Triage** (single ally, adjacent · 6 MP): heals 1.6× Mag, but only on allies below half HP.
- **Smelling Salts** (single ally, adjacent · 5 MP): removes Stun and gives +2 Move this turn.
- **In the game so far:** just **Purify** (single ally, range 3 · 3 MP, 12 MP pool), alongside her mending staff and random skill.

### Pepr: Poisoner
Bio to come.
- **Ascends into:** Assassin.
- **Look:** dark green outfit and green cloak, purple hair, dirk; hooded and masked as an Assassin.
- **Passive: Venom.** Every hit poisons the target (2 HP a turn for 3 turns, never below 1).
- **Poison Dart** (single, range 2–3 · cooldown 2): 0.6× damage and Poison.
- **Noxious Cloud** (3×3 at range 3 · cooldown 4): 0.3× damage, Poison and Weak for a turn.
- **Tumble** (cooldown 2): move up to 2 more tiles, ignoring height. Doesn't use her action.
