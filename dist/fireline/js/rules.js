// FIRELINE • all game state is plain, serializable data. No clocks or DOM here.
// Burning is an engine property. Tests enforce matching printed descriptions.
const burnIds = new Set(
  'bank wind charge skim turbo fog scout relay flare spray rescue thaw capacitor beacon carve headwater dart draft stator hold deluge governor mirror aurora lure mistline freight tailwind shelf frame raft short ballast vane volatile'.split(
    ' ',
  ),
)
const CARDS = {}
function add(id, name, cost, art, aim, text, plus) {
  CARDS[id] = { id, name, cost, art, aim, text, plus, burn: burnIds.has(id) }
}
add('low', 'Low Pass', 1, 0, 'line', 'Sweep for 1.', 'Sweep for 2.')
add('spot', 'Spot Drop', 1, 1, 'tile', 'Hit one fire for 2.', 'Hit one fire for 4.')
add(
  'foam',
  'Foam',
  1,
  3,
  'tile',
  'Hit for 1. Freeze this fire for 2 turns.',
  'Hit for 3. Freeze this fire for 2 turns.',
)
add(
  'bank',
  'Bank',
  0,
  2,
  'self',
  'Draw 1. Keep your hand next turn. Burn.',
  'Draw 2. Keep your hand next turn. Burn.',
)
add(
  'wind',
  'Second Wind',
  0,
  8,
  'self',
  'After a triple this turn, draw 2 and gain 1 energy. Burn.',
  'After a double this turn, draw 3 and gain 1 energy. Burn.',
)
add('lift', 'Heavy Lift', 2, 4, 'tile', 'Hit one fire for 7.', 'Hit one fire for 10.')
add(
  'cross',
  'Crossfire',
  2,
  5,
  'tile',
  'Sweep row then column for 1, from the left.',
  'Sweep row then column for 2, from the left.',
)
add(
  'break',
  'Firebreak',
  1,
  11,
  'line',
  'Freeze a line for 1 turn. Draw 1.',
  'Sweep for 1. Freeze the line for 1 turn. Draw 1.',
)
add('charge', 'Overcharge', 0, 12, 'self', 'Spend 1 health. Gain 2 energy. Burn.', 'Gain 2 energy. Burn.')
add('skim', 'Skim', 0, 7, 'line', 'Sweep for 1. Burn.', 'Sweep for 1. Draw 1. Burn.')
add('echo', 'Echo Flight', 1, 15, 'self', 'Repeat your next attack.', 'Repeat your next attack twice.')
add(
  'turbo',
  'Afterburner',
  1,
  6,
  'self',
  'All sweeps get +1 this battle. Burn.',
  'All sweeps get +2 this battle. Burn.',
)
add(
  'mist',
  'Sea Mist',
  1,
  13,
  'self',
  'Hit every frozen fire for 4. Draw 1.',
  'Hit every frozen fire for 6. Draw 2.',
)
add(
  'fog',
  'Fog Bank',
  2,
  14,
  'self',
  'Freeze all fires for 1 turn. Burn.',
  'Freeze all fires for 2 turns. Burn.',
)
add('scout', 'Recon', 0, 9, 'self', 'Draw 2. Burn.', 'Draw 3. Burn.')
add('tidal', 'Tidal Bore', 2, 7, 'line', 'Sweep for 3.', 'Sweep for 4.')
add('gain', 'Slipstream', 1, 2, 'line', 'Sweep for 1. Draw 1 per clear.', 'Sweep for 2. Draw 1 per clear.')
add(
  'relay',
  'Dispatch',
  1,
  10,
  'self',
  'Hit the hottest fire for 2 each turn end. Burn.',
  'Hit the hottest fire for 3 each turn end. Burn.',
)
add(
  'salvo',
  'Salvo',
  2,
  15,
  'self',
  'Hit the hottest for 2 three times.',
  'Hit the hottest for 2 five times.',
)
add(
  'loop',
  'Double Back',
  1,
  5,
  'line',
  'Sweep for 1, then reverse for 1.',
  'Sweep for 2, then reverse for 2.',
)
add(
  'dump',
  'Full Dump',
  1,
  4,
  'tile',
  'Hit for 2 per card left in hand. Discard them.',
  'Hit for 3 per card left in hand. Discard them.',
)
add(
  'flare',
  'Flare',
  0,
  6,
  'tile',
  'Grow a fire by 1. Draw 2. Burn.',
  'Grow a fire by 1. Draw 2, gain 1 energy. Burn.',
)
add('spray', 'Fine Spray', 2, 13, 'self', 'Hit every fire for 1. Burn.', 'Hit every fire for 2. Burn.')
add(
  'glide',
  'Glide',
  1,
  8,
  'line',
  'Sweep for 1. +1 per prior clear this turn.',
  'Sweep for 2. +1 per prior clear this turn.',
)
add(
  'hose',
  'Hose Reel',
  1,
  3,
  'line',
  'Hit first fire for 4. Carry excess down line.',
  'Hit first fire for 6. Carry excess down line.',
)
add(
  'rescue',
  'Rescue',
  1,
  10,
  'tile',
  'Hit for 2. Heal 2 on clear. Burn.',
  'Hit for 4. Heal 3 on clear. Burn.',
)
add(
  'shift',
  'Night Watch',
  1,
  9,
  'self',
  'Gain 2 energy next turn. Draw 1.',
  'Gain 3 energy next turn. Draw 2.',
)
add(
  'sleet',
  'Sleet',
  1,
  14,
  'tile',
  'Freeze this fire and its neighbors for 1 turn.',
  'Freeze this fire and its neighbors for 2 turns.',
)
// Each family has a way to set up, convert and spend a payoff. Family tags
// are drafting aids. Interactions always test what happened, never a tag.
add('ridge', 'High Pass', 1, 16, 'line', 'Sweep for 2 across peaks.', 'Sweep for 3 across peaks.')
add(
  'weave',
  'Scissors',
  1,
  17,
  'line',
  'Sweep 1. First clear sweeps its cross line for 2.',
  'Sweep 2. First clear sweeps its cross line for 3.',
)
add(
  'rush',
  'Falls',
  1,
  18,
  'line',
  'Sweep 1. +2 per lake scooped this battle.',
  'Sweep 2. +3 per lake scooped this battle.',
)
add(
  'burst',
  'Icefall',
  1,
  20,
  'tile',
  'Hit 3. If frozen, also hit neighbors for 4.',
  'Hit 5. If frozen, also hit neighbors for 6.',
)
add(
  'rime',
  'Cold Snap',
  1,
  21,
  'line',
  'Freeze a line for 1 turn, then sweep 1.',
  'Freeze a line for 1 turn, then sweep 2.',
)
add(
  'thaw',
  'Meltwater',
  0,
  22,
  'self',
  'First frozen clear on your turn gives 1 energy. Burn.',
  'First frozen clear on your turn gives 1 energy & draw 1. Burn.',
)
add(
  'cargo',
  'Freighter',
  2,
  24,
  'tile',
  'Hit 9. Excess hits the hottest fire.',
  'Hit 13. Excess hits the hottest fire.',
)
add(
  'shock',
  'Shockwave',
  2,
  25,
  'tile',
  'Hit 5. On clear hit neighbors for 3.',
  'Hit 7. On clear hit neighbors for 5.',
)
add(
  'breach',
  'Spillway',
  1,
  26,
  'tile',
  'Hit 3, or 8 after a 2-cost card this turn.',
  'Hit 5, or 12 after a 2-cost card this turn.',
)
add(
  'capacitor',
  'Capacitor',
  0,
  28,
  'self',
  'Gain 1 energy. Gain 2 instead after 2 burns. Burn.',
  'Gain 2 energy. Gain 3 instead after 2 burns. Burn.',
)
add(
  'formation',
  'Formation',
  1,
  29,
  'self',
  'Hit hottest for 2 once per earlier play this turn.',
  'Hit hottest for 3 per earlier play this turn.',
)
add(
  'beacon',
  'Beacon',
  1,
  30,
  'self',
  'Hit all for half your burns, rounded up. Burn.',
  'Hit all for 1 + half your burns, rounded up. Burn.',
)
const families = {
  wake: [
    'Cascade',
    'low',
    'cross',
    'wind',
    'skim',
    'turbo',
    'tidal',
    'gain',
    'loop',
    'glide',
    'hose',
    'ridge',
    'weave',
    'rush',
  ],
  crystal: ['Frost', 'foam', 'break', 'mist', 'fog', 'sleet', 'burst', 'rime', 'thaw'],
  piston: ['Heavy', 'spot', 'lift', 'salvo', 'dump', 'echo', 'cargo', 'shock', 'breach'],
  circuit: [
    'Relay',
    'bank',
    'shift',
    'charge',
    'scout',
    'relay',
    'flare',
    'capacitor',
    'formation',
    'beacon',
    'spray',
    'rescue',
  ],
}
library.forEach(([id, name, cost, aim, fam, text, plus], i) => {
  add(id, name, cost, 32 + i, aim, text, plus)
  families[fam].push(id)
})
const newAttack = new Map()
editions.forEach(([id, name, cost, aim, fam, text, plus, attack], i) => {
  if (text.endsWith('Burn.')) burnIds.add(id)
  add(id, name, cost, 80 + i, aim, text, plus)
  families[fam].push(id)
  if (i < 32) aircraft[planes[Math.floor(i / 8)]].cards.push(id)
  if (attack) newAttack.set(id, attack)
})
const modules = Object.keys(families)
function family(c) {
  return modules.find((a) => families[a].includes(key(c)))
}
const upgrades = {
  wake: ['Wake Pump', 'First sweep card clearing 2+ each turn draws 1 and makes your next attack repeat.'],
  crystal: ['Icebreaker', 'Each frozen clear hits its neighbors for 2. Frozen clears can chain.'],
  piston: [
    'Bypass Valve',
    'Excess on a targeted drop hits the hottest fire, up to 6. First overflow each turn gives 1 energy.',
  ],
  circuit: ['Pulse Radio', 'On your fourth play each turn, gain 1 energy and draw 2.'],
}

const RELICS = {
  swift: ['Merlin 12', 'Draw 2 on the first triple each turn.'],
  atlas: ['Pelican 04', 'First 2-cost card each turn costs 1 less.'],
  tern: ['Tern 86', 'Hit the 3 hottest frozen fires for 1 before intents resolve.'],
  cell: ['Auxiliary Cell', 'Start each battle with 1 extra energy.'],
  refund: ['Flywheel', 'First double or better each turn refunds 1 energy.'],
  sonar: ['Sonar', 'First single-tile attack each turn hits twice.'],
  coolant: ['Cold Front', 'Freeze the hottest fire for 1 turn at battle start.'],
  tank: ['Twin Tanks', 'First sweep each turn starts with +1 power.'],
  radio: ['Radio Tower', 'Draw an extra card each turn.'],
  shield: ['Breakwater', 'Prevent 1 settlement damage each turn.'],
  coil: ['Induction Coil', 'Every third card each turn hits the hottest fire for 3.'],
  gold: ['Salvage Winch', 'Earn 18 more coins after each fire battle.'],
  med: ['Field Station', 'Heal 1 at the end of every battle.'],
  valve: ['Check Valve', 'Sweeps gain +1 after hitting a fire that survives.'],
  spark: ['Spark Plug', 'First clear each turn draws 1. Automatic clears add it to the next hand.'],
  ice: ['Chiller', 'Freezing a fire also hits it for 1.'],
}
const fleet = ['swift', 'atlas', 'tern']
Object.assign(RELICS, additionalGear)
Object.assign(RELICS, fieldGear)
const loot = Object.keys(RELICS).filter(
  (id) => !fleet.includes(id) && !rigs.includes(id) && !['lamp', 'satchel'].includes(id),
)
for (let plane of Object.values(aircraft)) RELICS[plane.part] = [plane.trait, plane.rule]
Object.assign(RELICS, upgrades)
const pool = Object.keys(CARDS)
  .slice(4)
  .filter((c) => c !== 'ballast')
const risk = (c) => ['freight', 'short'].includes(key(c))
function acquire(s, c) {
  s.deck.push(c)
  if (risk(c)) s.deck.push('ballast')
}
function available(s) {
  // Each region rotates a matched set. Evergreen blueprints and the deck never rotate out.
  const region = regionFor(s.stage),
    offset = s.edition
  return pool.filter((c) => {
    if (exclusive(c) && exclusive(c) !== s.airframe) return false
    const n = info(c).art - 80
    if (n < 0) return true
    const pack = n < 32 ? Math.floor((n % 8) / 4) : Math.floor((n % 4) / 2)
    return region === 2
      ? s.deck.some((x) => key(x) === c) || n % 2 === offset
      : pack === (offset + region) % 2
  })
}
function marketCards(s) {
  const cards = shuffle(s, available(s))
  const i = cards.findIndex((c) => exclusive(c))
  cards.unshift(...cards.splice(i, 1))
  return cards.slice(0, 4)
}
const key = (c) => c.replace('+', '')
const info = (c) => CARDS[key(c)]
const has = (s, id) => s.gear.includes(id)
const condition = (s, index) => s.stage >= 3 && !!(s.flags & (1 << index))
const recovery = (s, n) => (condition(s, 2) ? Math.ceil(n / 2) : n)
const heal = (s, n) => (s.hp = Math.min(24, s.hp + recovery(s, n)))
const thinRefill = (s) => condition(s, 1) && s.b.turn === 1 && s.b.t !== 'B'
const fireSpill = (s) => (condition(s, 3) ? 3 : 2)
function install(s, g) {
  if (has(s, g)) return
  s.gear.push(g)
  if (g === 'satchel') s.deck.push('ballast', 'ballast')
}
function random(s) {
  let x = (s.rng = (s.rng + 0x6d2b79f5) >>> 0)
  x = Math.imul(x ^ (x >>> 15), x | 1)
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296
}
function shuffle(s, a) {
  a = a.slice()
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(random(s) * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const pick = (s, a) => a[Math.floor(random(s) * a.length)]
const ids = Array.from({ length: 25 }, (_, i) => i)
const lines = Array.from({ length: 20 }, (_, n) =>
  Array.from({ length: 5 }, (_, i) => {
    let p = n % 10 >= 5 ? 4 - i : i
    return n < 10 ? (n % 5) * 5 + p : p * 5 + (n % 5)
  }),
)
const adjacent = (i) =>
  [i - 5, i + 5, i - 1, i + 1].filter(
    (j) => j >= 0 && j < 25 && (Math.abs(j - i) == 5 || Math.floor(j / 5) == Math.floor(i / 5)),
  )
const layouts = {
  'Pine Sound': [2, 6, 10, 11, 12, 18, 23],
  'Orca Point': [0, 4, 6, 7, 8, 12, 17, 22],
  'Fir Hollow': [1, 5, 7, 8, 13, 19, 23, 24],
  'Split Rock': [0, 6, 10, 12, 14, 18, 24],
  'Elk Inlet': [1, 2, 3, 7, 11, 13, 17, 21, 22, 23],
  'Salt Creek': [0, 1, 7, 12, 13, 14, 18, 23],
  'Copper Bay': [0, 3, 5, 8, 10, 13, 15, 18, 20, 23],
  'North Head': [1, 4, 5, 8, 11, 12, 13, 16, 19, 20],
  'Red Narrows': [2, 6, 8, 10, 11, 12, 13, 14, 16, 18, 22],
  'Cinder Mill': [0, 1, 5, 6, 12, 18, 19, 23, 24],
  'Twin Crowns': [0, 2, 5, 6, 7, 9, 11, 13, 15, 17, 18, 19, 22, 24],
  Thunderhead: [0, 2, 4, 5, 7, 9, 11, 12, 13, 15, 17, 19, 20, 22, 24],
  Firewheel: [0, 1, 2, 3, 4, 5, 9, 11, 12, 13, 15, 19, 20, 21, 22, 23, 24],
  'Crown Fire': [2, 5, 6, 7, 8, 11, 12, 13, 16, 17, 18, 19, 22],
  'Lightning Storm': [1, 3, 5, 9, 11, 12, 13, 15, 19, 21, 23],
  Firestorm: [0, 1, 2, 3, 4, 6, 12, 16, 18, 20, 21, 22, 23, 24],
}
const specials = {
  'Twin Crowns': 'Two cores feed neighbors +2. Freeze or clear either core.',
  Thunderhead: 'Blue links and two lightning strikes on turns 1–3.',
  Firewheel: 'Two opposite fronts grow +2 and rotate each turn.',
  'Red Narrows': 'Wind tunnel • spreads ignite at 2.',
  'Cinder Mill': 'Hot coals • growth adds 2.',
  'Crown Fire': 'The center feeds adjacent fires +2 each turn. Freeze or clear it.',
  'Lightning Storm': 'Lightning strikes after turns 1, 2 and 3. Clear early to escape.',
  Firestorm: 'A rotating front adds 2 to burning tiles on one line each turn.',
}
Object.assign(specials, warnings)
Object.assign(RELICS, cargoGear)
const types = { F: 'Fire', E: 'Elite', H: 'Hangar', M: 'Market', A: 'Airfield', X: 'Signal', B: 'Boss' }
const events = ['Floating Depot', 'Radio Silence', 'Mail Flight']
// Separate encounter and offer streams keep the route stable across deck changes.
function stream(s, tag) {
  let n = 1
  for (let c of s.seed + '|' + tag) n = (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0
  return { rng: n }
}
function offer(s, bonus, exclude = []) {
  const rng = stream(s, 'draft' + s.stage + '/' + s.lane + '/' + exclude.length)
  const cards = shuffle(
    rng,
    available(s).filter((c) => !exclude.map(key).includes(c)),
  )
  // Offer one airframe blueprint and one module match. Keep their positions unpredictable.
  const own =
    !s.stage || [5, 7, 9, 13, 17].includes(s.stage) || exclude.length
      ? cards.splice(
          cards.findIndex((c) => exclusive(c)),
          1,
        )[0]
      : null
  const wanted = shuffle(
    rng,
    modules.filter((id) => has(s, id)),
  )
  const match = cards.findIndex((c) => family(c) === wanted[0])
  if (match >= 0 && (!own || family(own) !== wanted[0]))
    cards.splice(Math.floor(random(rng) * (own ? 2 : 3)), 0, ...cards.splice(match, 1))
  if (own) cards.splice(Math.floor(random(rng) * 3), 0, own)
  const star = Math.floor(random(rng) * 3)
  return cards.slice(0, 3).map((c, i) => c + (bonus && i === star ? '+' : ''))
}
function blockedTile(b, i) {
  return b.peaks.includes(i) || b.sea.includes(i)
}
function flightPath(b, a, c) {
  const l = lines[a],
    stop = l.findIndex((i) => b.peaks.includes(i))
  return stop < 0 || ['ridge', 'gorge', 'bridge'].includes(key(c)) ? l : l.slice(0, stop)
}
function crossLine(b, i, column) {
  const l = lines[column ? 10 + (i % 5) : Math.floor(i / 5)]
  let j = l.indexOf(i),
    k = j
  while (j > 0 && !b.peaks.includes(l[j - 1])) j--
  while (k < 4 && !b.peaks.includes(l[k + 1])) k++
  return l.slice(j, k + 1)
}
function buildTerrain(s, b) {
  if (s.stage < 3 || b.mission === 'watch') return
  const region = s.stage >= 8,
    rand = stream(s, 'land' + s.stage + s.lane)
  // Geographies change the length and value of sweeps without hiding a cell
  // between two ridges. Every fire is accessible on both axes.
  const shapes = [
    [
      [0, 1, 5, 19, 23, 24],
      [8, 16],
    ],
    [
      [0, 4, 20, 24],
      [6, 18],
    ],
    [
      [3, 4, 9, 15, 20, 21],
      [7, 13, 16],
    ],
    [
      [0, 5, 10, 14, 19, 24],
      [8, 11, 17],
    ],
    [
      [0, 1, 3, 4, 20, 24],
      [7, 11, 18],
    ],
  ]
  let [sea, peaks] = shapes[(s.lane + Math.floor(random(rand) * shapes.length)) % shapes.length]
  const protectedCells = [12]
  if (b.name === 'Twin Crowns' || b.warning === 'Twin Crowns') protectedCells.push(6, 18)
  b.sea = sea.slice(0, region ? sea.length : 2)
  b.peaks = peaks.filter((i) => !protectedCells.includes(i)).slice(0, region ? 3 : 1)
  if (region && !b.peaks.length) b.peaks = [8, 16]
  // Leave room for water, truck and safe deployment.
  while (ids.filter((i) => !blockedTile(b, i)).length < b.fire.filter(Boolean).length + 2) b.sea.pop()
  for (const i of [...b.peaks, ...b.sea]) {
    if (!b.fire[i]) continue
    const j = ids
      .filter((j) => !blockedTile(b, j) && !b.fire[j])
      .sort((x, y) => Math.abs(i - x) - Math.abs(i - y))[0]
    b.fire[j] = b.fire[i]
    b.fire[i] = 0
  }
}

function newRun(seed, red = false, airframe = 'kestrel', options = {}) {
  const plane = aircraft[airframe]
  let s = {
    seed: String(seed),
    rig: !!options.rig,
    flags: options.black ? (Number(options.flags) || 0) & 15 : 0,
    edition: 0,
    red: red || !!options.black,
    black: !!options.black,
    daily: options.daily || '',
    rng: 1,
    hp: 24,
    gold: 35,
    airframe,
    deck: plane.deck.slice(),
    gear: [plane.part],
    stage: -1,
    lane: 1,
    path: [],
    stats: { rescues: 0, scoops: 0, towers: 0, clears: 0, best: 0, battles: 0, turns: 0, plays: 0 },
    screen: 'map',
  }
  for (let c of s.seed) s.rng = (Math.imul(s.rng, 31) + c.charCodeAt(0)) >>> 0
  s.edition = Number(random(stream(s, 'pack')) >= 0.5) ^ Number(s.rig)
  let fires = shuffle(s, Object.keys(layouts).slice(1, 8)),
    elites = shuffle(s, ['Red Narrows', 'Cinder Mill']),
    signals = shuffle(s, events)
  s.route = ['-F-', 'FFF', 'XFM', 'EFX', '-A-', 'FFF', 'MXE', 'FFF', 'EHF', 'MHX', '-B-'].map((row, z) => {
    let fire = z ? fires[z % 7] : 'Pine Sound',
      elite = elites[z === 6 ? 1 : 0],
      signal = (row.includes('X') && signals.pop()) || pick(s, events)

    return [...row].map((t, i) =>
      t === '-'
        ? null
        : {
            t,
            name:
              t === 'B'
                ? pick(s, Object.keys(layouts).slice(-3))
                : t === 'F'
                  ? row === 'FFF'
                    ? fires[(z + i - 1) % 7]
                    : fire
                  : t === 'E'
                    ? elite
                    : t === 'X'
                      ? signal
                      : types[t],
            variant: i,
          },
    )
  })
  // Keep V5 opening signatures and Pine Sound RNG. Later encounters have
  // independent streams, so shopping and hand shuffles cannot reroll terrain.
  const original = s.route,
    end = original[10][1]
  const bag = stream(s, 'range')
  const late = shuffle(bag, fires)
  const stop = (t, name, i) => ({ t, name: name || types[t], variant: i })
  const row = (pattern, k = 0) =>
    [...pattern].map((t, i) =>
      t === '-'
        ? null
        : stop(
            t,
            t === 'F'
              ? late[(i + k) % 7]
              : t === 'X'
                ? pick(bag, events)
                : t === 'E'
                  ? pick(bag, elites)
                  : null,
            i,
          ),
    )
  const second = pick(
    bag,
    ['Twin Crowns', 'Thunderhead', 'Firewheel'].filter(
      (_, i) => ['Crown Fire', 'Lightning Storm', 'Firestorm'][i] !== end.name,
    ),
  )
  s.route = [
    ...original.slice(0, 6),
    row('MHM'),
    [null, end, null],
    row('XMX'),
    row('FFF'),
    row('EMX'),
    row('FFF', 2),
    row('MHE'),
    row('FFF', 4),
    row('MHM'),
    [null, stop('B', second, 1), null],
  ]
  // Two crossings and a shorter final region. Keep the deck throughout.
  const third = pick(bag, bosses.slice(6))
  s.route[3] = row('EXF', 3)
  s.route.push(row('MXH'), row('FFF'), row('EXM'), row('FFF'), row('MHM'), [
    null,
    stop('B', third, 1),
    null,
  ])
  const ash = shuffle(bag, Object.keys(terrainBooks).slice(3))
  const radio = shuffle(
    stream(s, 'contacts'),
    contacts.slice(0, openContacts).map((_, i) => i),
  )
  const early = shuffle(bag, ['Chimney', 'Swarm', 'Blackout'])
  const lateProblems = shuffle(bag, ['Serpent', 'Furnace', 'Ghost Light'])
  for (const [z, legs] of s.route.entries())
    for (const [i, n] of legs.entries())
      if (n) {
        if (n.t === 'X') {
          n.who =
            z === 3
              ? openContacts + 3 * Math.floor(random(stream(s, 'story')) * serials.length)
              : radio.pop()
          n.name = contacts[n.who][0]
        }
        if (n.t === 'F' && z >= 2) {
          if (z >= 16) n.name = ash.pop()
          if (z === 2 || z === 3 || z === 9 || z === 11) n.hazard = early[(z + i) % 3]
          if (z === 17) n.hazard = lateProblems[i]
        }
      }
  Object.assign(s.stats, {
    accepted: 0,
    delivered: 0,
    caches: 0,
    races: 0,
    deals: 0,
    signals: 0,
    peak: 0,
    record: 0,
    story: '',
  })
  // Preserve the classic opening board stream with exactly two signature rolls.
  const signature = stream(s, 'signature')
  for (let [k, opts] of Object.entries(plane.rolls)) s.deck[+k] = pick(signature, opts)
  random(s)
  random(s)
  enter(s, 1)
  return s
}
const node = (s) => s.route[s.stage][s.lane]
function enter(s, i) {
  if (s.screen !== 'map' || Math.abs(i - s.lane) > 1 || !s.route[s.stage + 1]?.[i]) return
  s.stage++
  s.lane = i
  s.path.push(i)
  if (s.stage >= 2) s.rng = stream(s, 'leg' + s.stage + '/' + i).rng
  let { t, name } = node(s)
  s.screen = types[t].toLowerCase()
  const gear = () =>
    shuffle(
      s,
      loot.filter((id) => !has(s, id)),
    )
  if ('FEB'.includes(t)) battle(s, name, t)
  if (t === 'M') s.shop = { cards: marketCards(s), gear: gear().slice(0, 2), removed: 0 }
  if (t === 'M' && s.stage >= 6) {
    const extras = ['lamp', 'satchel'].filter((g) => !has(s, g))
    const stock = stream(s, 'prototype' + s.stage + i)
    if (extras.length && random(stock) < 0.4) s.shop.gear[1] = pick(stock, extras)
  }
  if (t === 'X') {
    s.gift = gear()[0]
    prepareContact(s)
  }
}
function battle(s, name, t) {
  s.screen = 'battle'
  const compound = s.red && s.stage >= 3
  let b = (s.b = {
    name,
    t,
    peaks: [],
    sea: [],
    powers: {},
    prints: [],
    lastCard: '',
    banked: 0,
    future: 0,
    bonusDraw: 0,
    scoops: 0,
    chill: 0,
    smoke: s.stage >= 13 ? 2 : s.stage >= 7 || compound ? 3 : 0,
    fire: ids.map(() => 0),
    ice: ids.map(() => 0),
    turn: 0,
    draw: shuffle(s.stage >= 2 ? stream(s, 'hand' + s.stage + '/' + s.lane) : s, s.deck),
    hand: [],
    discard: [],
    burn: [],
    boost: 0,
    auto: 0,
    echo: 0,
    next: 0,
    mission:
      !s.stage || (s.stage === 5 && s.lane === 1) || (s.stage === 9 && s.lane === 0)
        ? 'rescue'
        : s.stage === 1 || (s.stage === 11 && s.lane === 2)
          ? 'watch'
          : 'fire',
    rail: -1,
    freight: true,
    spring: -1,
    waves: s.stage === 1 ? [2, 2, 3][s.lane] : 4,
    lakes: [],
    camps: [],
    rescued: 0,
    tower: -1,
    intact: true,
  })
  let tier = s.stage < 5 ? Math.floor(s.stage / 3) : s.stage < 9 ? 2 : s.stage < 15 ? 3 : 4,
    elite = t === 'E'
  let cells = layouts[name] || terrainBooks[name]
  if (t === 'F' && s.stage) {
    // Alternate approaches give each lane a different opening line.
    cells = cells.map((i) => (s.lane === 0 ? 24 - i : s.lane === 2 ? (i % 5) * 5 + Math.floor(i / 5) : i))
  }
  for (let i of cells) b.fire[i] = 1 + Math.floor(random(s) * (3 + tier + (elite ? 1 : t === 'B' ? 2 : 0)))
  if (s.stage === 0) {
    b.fire.fill(0)
    b.lakes = [10]
    b.camps = [14, 20]
    // A short rescue with two solutions. One lane follows a lake, while
    // the other rewards a setup hit. Later runs shuffle the approaches.
    const variant = (b.variant = Math.floor(random(s) * 3))
    for (let [i, n] of [
      [11, 3],
      [12, 4],
      [13, 2],
      [24, 3],
      [23, 2],
      [22, 3],
      [5, 2],
      [6, 2],
    ])
      b.fire[i] = n
    if (variant === 1) {
      b.fire[0] = 1
      b.fire[15] = 4
      b.fire[11] = 4
      b.fire[6] = 0
      b.fire[22] = 0
    }
    if (variant === 2) {
      b.fire[24] = 0
      b.fire[23] = 3
      b.fire[22] = 4
      b.fire[19] = 3
      b.fire[11] = 2
      b.fire[13] = 0
      b.lakes = [24]
    }
    // Both camps have a guarded approach. One short pass can still free a crew.
    b.fire[12] = 5
    b.fire[5] = 4
    b.fire[15] = variant === 1 ? 4 : 2
    b.fire[23] = 3
    b.fire[22] = 3
    b.fire[21] = 1
    b.fire[8] = 3

    b.draw = s.deck.slice().reverse()
  } else {
    b.fire[pick(s, cells)] += tier + 1
    if (s.stage >= 5 && t === 'F') {
      for (let j of shuffle(s, cells).slice(0, s.stage === 5 ? 6 : 8)) b.fire[j]++
      if (([13, 19].includes(s.stage) || (s.stage === 5 && s.lane !== 1)) && b.mission === 'fire') {
        // An early, smaller version of the final problem. The route shows which one.
        b.warning = s.route[border[regionFor(s.stage)]][1].name
        if (b.warning === 'Crown Fire') {
          b.fire[12] = 7
          for (let j of adjacent(12)) if (!b.fire[j]) b.fire[j] = 2
        }
        if (b.warning === 'Twin Crowns')
          for (const j of [6, 18]) {
            b.fire[j] = 6
            for (const k of adjacent(j)) if (!b.fire[k]) b.fire[k] = 2
          }
        if (b.warning === 'Firestorm' || b.warning === 'Firewheel')
          for (let j of [0, 1, 2]) if (!b.fire[j]) b.fire[j] = 2
      }
    }
    if (['Furnace', 'Ghost Light'].includes(b.warning || node(s)?.hazard || name)) {
      b.fire[12] = t === 'B' ? 10 : 6
      if ([name, b.warning, node(s)?.hazard].includes('Furnace'))
        for (const i of adjacent(12)) b.fire[i] = Math.max(3, b.fire[i])
    }
    if (elite) {
      b.fire[12] = 6 + tier
      if (s.stage >= 6) for (let j of cells) if (j !== 12) b.fire[j] = Math.max(3, b.fire[j])
    }
    if (t === 'B') {
      if (name === 'Twin Crowns') b.fire[6] = b.fire[18] = 9
      else if (!warnings[name]) b.fire[12] = name === 'Crown Fire' ? 11 : 8
      for (let i of cells)
        if (i !== 12)
          b.fire[i] = Math.min(s.stage === 7 ? 6 : 8, Math.max(s.stage === 7 ? 2 : 3, b.fire[i]))
    }
  }
  // Each map has its own usable geography, independent of cards or equipment.
  // A grid battle without a lookout still links around the central junction.
  b.grid =
    compound ||
    b.mission === 'watch' ||
    ['Copper Bay', 'Thunderhead', 'Lightning Storm', 'North Head', 'Red Narrows'].includes(name)
  b.scene = !s.stage
    ? 'pine'
    : b.mission === 'watch' || name === 'Lightning Storm' || name === 'Thunderhead'
      ? 'grid'
      : b.mission === 'rescue' ||
          ['Split Rock', 'Elk Inlet', 'Salt Creek', 'North Head', 'Red Narrows'].includes(name)
        ? 'snow'
        : ['Firewheel', 'Firestorm', 'Cinder Mill', 'Fir Hollow', 'Copper Bay'].includes(name)
          ? 'cinder'
          : 'pine'
  if (s.stage >= 16) b.scene = 'lava'
  if (s.stage) {
    if (b.mission === 'watch') {
      b.tower = [7, 12, 17][s.lane]
      b.fire[b.tower] = 0
      let near = shuffle(s, adjacent(b.tower))
      if (s.stage === 1) {
        // Keep the first watch legible. Three linked attacks and a small
        // number of feeders offer several ways to protect the lookout.
        const outside = ids.filter((i) => b.fire[i] && !near.includes(i))
        outside.sort((a, c) => b.fire[a] - b.fire[c])
        b.fire.fill(0)
        for (const i of outside.slice(0, s.lane === 2 ? 5 : 4)) b.fire[i] = 1 + (i % 3)
        for (const i of near.slice(0, 3)) b.fire[i] = 4 + Number(s.red)
        for (const i of outside.slice(0, 5)) b.fire[i] = 4 + (i % 3)
      } else {
        for (let i of ids) if (b.fire[i] && !near.includes(i)) b.fire[i]++
        for (let i of near.slice(0, 3)) b.fire[i] = 3 + tier
      }
      // A guaranteed pass makes the first scoop a real choice on every approach.
      let at = b.draw.lastIndexOf('low')
      if (at >= 0) b.draw.push(...b.draw.splice(at, 1))
    }
    buildTerrain(s, b)
    // Along the glacier, the meltwater channel refills once each turn. The
    // mill's supply train can be intercepted once, after a kill on that pass.
    if (['snow', 'cinder'].includes(b.scene)) {
      let channel = b.scene === 'snow' ? [5, 10, 1] : [15, 10, 21]
      let spot =
        channel.find((i) => !b.fire[i] && !blockedTile(b, i)) ??
        ids.find((i) => !blockedTile(b, i) && !b.fire[i])
      if (b.fire[spot]) {
        const landing = ids.find((i) => !b.fire[i] && i !== 12)
        b.fire[landing] = b.fire[spot]
        b.fire[spot] = 0
      }
      if (b.scene === 'snow') b.spring = spot
      else b.rail = spot
    }
    let free = shuffle(
      s,
      ids.filter(
        (i) => !b.fire[i] && !blockedTile(b, i) && i !== b.tower && i !== b.spring && i !== b.rail,
      ),
    )
    if (b.mission === 'rescue') {
      free.sort(
        (a, c) => Number([1, 0, 14, 19, 20, 24].includes(c)) - Number([1, 0, 14, 19, 20, 24].includes(a)),
      )
      b.camps = free.splice(0, 2)
    }
    let capacity = b.mission === 'watch' ? 2 : 1
    free.sort((a, bx) => traffic(b, bx) - traffic(b, a))
    b.lakes = b.spring >= 0 ? [b.spring] : free.slice(0, capacity)
  }
  b.water = b.lakes.slice()
  // Families are properties of individual fires, not of cards.
  b.oil = []
  if (!s.stage) b.oil = [12]
  else if (compound || !b.grid) {
    let candidates = shuffle(
      s,
      ids.filter((i) => b.fire[i] >= 3 && i !== 12),
    )
    b.oil = candidates.slice(0, (t === 'B' ? 3 : 2) + Number(condition(s, 3)))
  }
  if (s.stage === 2 || s.stage === 5) {
    for (const i of ids)
      if (b.fire[i]) b.fire[i] += Number(b.fire[i] < 5) + Number(i % 3 === 1) + Number(s.red && i % 2 === 0)
  }
  if (s.stage === 15) b.smoke = 3
  if (s.stage < 7) b.smoke = s.red ? 4 : 5
  outfit(s)
  if (has(s, 'kicker')) {
    b.echo++
    note('kicker', 'Repeat next attack')
  }
  if (has(s, 'coolant')) {
    b.ice[hottest(b)] = 1
    note('coolant', 'Freeze hottest for 1')
  }
  start(s)
}
function traffic(b, i) {
  return Math.max(...[Math.floor(i / 5), 10 + (i % 5)].map((n) => lines[n].filter((j) => b.fire[j]).length))
}
function won(b) {
  if (b.secondFront) return false
  if (b.mission === 'rescue' && b.rescued === 2) return true
  return !b.fire.some(Boolean) && (b.mission !== 'watch' || b.turn >= b.waves)
}
function terrain(b, i) {
  return (
    blockedTile(b, i) ||
    b.water.includes(i) ||
    b.camps.includes(i) ||
    b.tower === i ||
    b.rail === i ||
    b.cache === i
  )
}
// Ordered recorder shared by aircraft previews, live play, saves and tests.
// No RNG reads, no inspection of the contents of a draw.
let recorder = null
function recorded(fn) {
  const outer = recorder,
    entries = []
  recorder = entries
  try {
    return { result: fn(), entries }
  } finally {
    recorder = outer
  }
}
function note(source, text, amount = 0, count = 0) {
  if (recorder) recorder.push({ source, text, amount, count })
}
function draw(s, n, source = '@') {
  const before = s.b.hand.length,
    requested = n
  let b = s.b
  while (n-- > 0 && b.hand.length < 9) {
    if (!b.draw.length) {
      b.draw = shuffle(s, b.discard)
      b.discard = []
    }
    if (!b.draw.length) break
    b.hand.push(b.draw.pop())
  }
  if (requested && recorder) {
    const actual = b.hand.length - before
    note(
      source,
      'Draw ' +
        actual +
        (actual < requested ? (b.hand.length === 9 ? ' · hand full' : ' · piles empty') : ''),
      0,
      actual,
    )
  }
  return b.hand.length - before
}
const hottest = (b) => b.fire.indexOf(Math.max(...b.fire))
function start(s) {
  let b = s.b
  const plane = planeOf(s)
  const unused = b.energy || 0
  const carry = has(s, 'reservoir')
    ? Math.min(unused, has(s, 'wheel') ? 3 : plane.capacity - plane.energy)
    : 0
  const spare = unused === 1 && has(s, 'spare') ? 1 : 0
  if (unused >= 2 && has(s, 'bankBox')) b.bonusDraw += 2
  b.turn++
  if (b.spring >= 0) b.lakes = [b.spring]
  s.stats.turns++
  Object.assign(b, {
    energy:
      plane.energy +
      carry +
      spare +
      b.next +
      (b.turn === 1
        ? (plane.start || 0) +
          Number(has(s, 'cell')) +
          (has(s, 'glider') ? Math.min(2, s.deck.filter((c) => key(c) === 'ballast').length) : 0)
        : 0),
    carry,
    lastAxis: null,
    projectedDraw: false,
    freePlays: 0,
    burns: 0,
    whistleUsed: false,
    shellUsed: false,
    punchUsed: false,
    pickUsed: false,
    shoesUsed: false,
    axisUsed: false,
    lampUsed: false,
    sunrise: b.powers.daybreak || 0,
    recorded: null,
    extraPaths: [],
    ghostPower: has(s, 'projector') ? 2 : plane.replay || 0,
    pumped: false,
    brineUsed: false,
    recallUsed: false,
    shelfUsed: false,
    vaneUsed: false,
    impellerUsed: false,
    backwashUsed: false,
    rimeUsed: false,
    next: 0,
    plays: 0,
    turnDamage: 0,
    turnCards: '',
    valveUsed: false,
    wakeUsed: false,
    chilled: false,
    keep: false,
    heavy: false,
    pulleyUsed: false,
    double: false,
    triple: false,
    kills: 0,
    first: true,
    sonar: true,
    intents: [],
  })
  if (b.outage) {
    b.energy--
    b.outage = false
  }
  const opening = b.turn === 1
  if (has(s, 'pressure')) {
    if (!opening && b.banked) note('pressure', 'Stored pressure expired')
    b.banked = opening ? 1 : 0
  }
  if (opening) {
    b.energy += 2 * Number(s.hp <= 9 && has(s, 'jacket')) + Number(has(s, 'wheel'))
    b.energy = Math.max(1, b.energy)
  }
  let count = 5 + b.bonusDraw + Number(has(s, 'radio')) + Number(b.mission === 'watch' && b.intact)
  count -= 2 * Number(has(s, 'lamp'))
  if (carry >= 1) count++
  if (opening) count += 2 * Number(has(s, 'satchel')) - Number(condition(s, 0) && b.t !== 'B')
  if (b.turn === 2) {
    if (condition(s, 0) && b.t !== 'B') count++
    if (condition(s, 1) && b.t !== 'B') b.energy = Math.max(1, b.energy - 1)
  }
  if (recorder) {
    if (carry) note('reservoir', 'Carry ' + carry + ' energy · +1 draw slot')
    if (unused > 3 && has(s, 'wheel')) note('wheel', 'Carry capped at 3')
    if (spare) note('spare', '+1 energy')
    if (unused >= 2 && has(s, 'bankBox')) note('bankBox', '+2 draw slots')
    if (opening) {
      if (has(s, 'cell')) note('cell', '+1 energy')
      if (has(s, 'pressure')) note('pressure', 'Store 1 power')
      if (has(s, 'wheel')) note('wheel', '+1 energy')
      if (has(s, 'satchel')) note('satchel', '+2 draw slots')
      if (has(s, 'jacket') && s.hp <= 9) note('jacket', '+2 energy')
      const n = s.deck.filter((c) => key(c) === 'ballast').length
      if (n && has(s, 'glider')) note('glider', '+' + Math.min(2, n) + ' energy')
    }
    if (has(s, 'radio')) note('radio', '+1 draw slot')
    if (has(s, 'lamp')) note('lamp', '−2 draw slots')
    if (b.mission === 'watch' && b.intact) note('@', 'Lookout · +1 draw slot')
    note('@', 'Turn ' + b.turn + ' · ' + b.energy + ' energy')
  }
  draw(s, Math.max(2, count))
  b.bonusDraw = 0
  if (s.stage >= 2) s.rng = stream(s, 'wind' + s.stage + '/' + s.lane + '/' + b.turn).rng
  // Intent targets lock at turn start. Strength of attacks tracks remaining intensity.
  let targets = new Set(),
    attacks = 0
  for (let i of ids)
    if (b.fire[i]) {
      let dest = adjacent(i).filter((j) => !b.fire[j] && !terrain(b, j) && !targets.has(j))
      let r = random(s),
        type = r < 0.36 ? 'attack' : r < 0.65 && dest.length ? 'spread' : 'grow'
      if (!s.stage) {
        if (b.turn === 1) type = [5, 12, 23, 8].includes(i) ? 'attack' : 'grow'
        else if (type === 'spread' && targets.size) type = 'grow'
      }
      // Only adjacent flames can strike the lookout. Shield it with a clear or freeze.
      if (b.mission === 'watch') {
        type = adjacent(b.tower).includes(i)
          ? 'strike'
          : dest.length && r < (s.stage === 1 ? 0.22 : 0.38)
            ? 'spread'
            : 'grow'
      } else if (b.grid && adjacent(12).includes(i)) type = 'strike'
      if (type === 'attack' && ++attacks > 4) type = s.stage && dest.length ? 'spread' : 'grow'
      let j = type === 'spread' ? pick(s, dest) : i
      if (type === 'spread') targets.add(j)
      b.intents.push({
        i,
        j,
        type,
        n:
          (type === 'spread' && b.name === 'Red Narrows') || (type === 'grow' && b.name === 'Cinder Mill')
            ? 2
            : 1,
      })
    }
  if (s.stage >= 5 && (b.turn === 1 || b.t === 'B')) {
    // Advance scouts see a smaller first assault. Overflowing attacks grow
    // in place, so the respite costs real work on the following turn.
    let left =
      b.turn > 1
        ? s.stage === 7
          ? 2
          : s.stage === 21
            ? 4
            : 3
        : s.stage === 21
          ? 2
          : s.stage === 15
            ? 2
            : 3
    for (const x of b.intents
      .filter((x) => x.type === 'strike' || x.type === 'attack')
      .sort(
        (x, y) => Number(y.type === 'strike') - Number(x.type === 'strike') || b.fire[x.i] - b.fire[y.i],
      ))
      if (left-- <= 0) x.type = 'grow'
  }
  if (b.grid) {
    // A near fire draws current from the closest available outer fire.
    // Breaking either endpoint disables the whole link. Links lock for this turn.
    const sources = ids.filter((i) => b.fire[i] && !adjacent(b.tower < 0 ? 12 : b.tower).includes(i))
    const distance = (i, j) => Math.abs((i % 5) - (j % 5)) + Math.abs(Math.floor(i / 5) - Math.floor(j / 5))
    for (const x of b.intents.filter((x) => x.type === 'strike')) {
      const j = sources.sort((a, c) => distance(x.i, a) - distance(x.i, c) || b.fire[a] - b.fire[c])[0]
      if (j == null) x.type = 'grow'
      else x.link = j
    }
  }
  if (
    s.stage >= 9 &&
    !warnings[b.threat] &&
    b.mission !== 'watch' &&
    (b.turn === 1 || (b.turn === 3 && b.t === 'B')) &&
    b.name !== 'Thunderhead'
  ) {
    const shores = shuffle(
      s,
      ids.filter((i) => !terrain(b, i) && !b.fire[i] && !targets.has(i)),
    )
    for (const j of shores.slice(0, 2)) {
      targets.add(j)
      b.intents.push({ i: -1, j, type: 'ember', n: 3 })
    }
  }
  if (b.mission === 'watch' && b.turn < b.waves) {
    let sites = shuffle(
      s,
      ids.filter((i) => !b.fire[i] && !terrain(b, i) && !targets.has(i)),
    )
    sites.sort((a, c) => Number(adjacent(b.tower).includes(c)) - Number(adjacent(b.tower).includes(a)))
    for (let j of sites.slice(0, s.stage === 1 ? 2 : 3))
      b.intents.push({ i: -1, j, type: 'bolt', n: 2 + b.turn + Math.floor(s.stage / 4) })
  }
  if (b.t === 'B' && b.turn >= 3)
    b.intents.push({ i: -1, j: 12, type: 'surge', n: Math.min(s.stage >= 15 ? 6 : 4, b.turn - 1) })
  if ([9, 19].includes(s.stage) && b.turn === 1 && b.mission === 'fire' && b.t === 'F') {
    const landing = b.intents.filter((x) => x.type === 'ember')
    for (const j of ids.filter((i) => !b.fire[i] && !terrain(b, i) && !b.intents.some((x) => x.j === i))) {
      if (landing.length >= 3) break
      const x = { i: -1, j, type: 'ember', n: 3 }
      b.intents.push(x)
      targets.add(j)
      landing.push(x)
    }
    if (landing.length) b.secondFront = true
  }
  frontIntents(s)
  if (s.stage === 21) {
    const i = b.name === 'Serpent' ? b.head : 12
    if (b.fire[i]) b.intents.push({ i, j: i, type: 'roar', n: 4 })
  }
  const threat = b.warning || b.name
  if (threat === 'Twin Crowns') {
    for (let i of [6, 18])
      if (b.fire[i]) for (let j of adjacent(i)) if (b.fire[j]) b.intents.push({ i, j, type: 'feed', n: 2 })
  }
  if (threat === 'Firewheel') {
    for (const row of b.turn % 2 ? [0, 4] : [10, 14])
      for (const j of lines[row]) if (b.fire[j]) b.intents.push({ i: j, j, type: 'front', n: 2 })
  }
  if (threat === 'Crown Fire' && b.fire[12])
    for (let j of adjacent(12)) if (b.fire[j]) b.intents.push({ i: 12, j, type: 'feed', n: 2 })
  if ((threat === 'Lightning Storm' || threat === 'Thunderhead') && b.turn <= (b.warning ? 2 : 3))
    for (let j of shuffle(
      s,
      ids.filter((i) => !b.fire[i] && !terrain(b, i) && !targets.has(i)),
    ).slice(0, b.warning ? 1 : 2))
      b.intents.push({ i: -1, j, type: 'bolt', n: threat === 'Thunderhead' ? 3 : 2 })
  if (threat === 'Firestorm')
    for (let j of lines[[0, 14, 4, 10][(b.turn - 1) % 4]])
      if (b.fire[j]) b.intents.push({ i: j, j, type: 'front', n: 2 })
}
// Each board owns one visible field problem. Replace the source's ordinary intent
// where necessary so that its badge is also a reliable description of its action.
function frontIntents(s) {
  const b = s.b,
    kind = b.threat
  if (!warnings[kind]) return
  const live = ids.filter((i) => b.fire[i])
  const occupied = new Set(b.intents.filter((v) => v.j !== v.i).map((v) => v.j))
  const free = (i) => !b.fire[i] && !terrain(b, i) && !occupied.has(i)
  const vacant = ids.filter(free)
  const replace = (i, ...rows) => {
    b.intents = b.intents.filter((x) => x.i !== i)
    b.intents.push(...rows)
  }
  if ((kind === 'Serpent' || kind === 'Swarm') && b.fire[b.head]) {
    const reserve = kind === 'Serpent' ? 1 : 2
    while (vacant.length < reserve) {
      const spread = b.intents.find((v) => v.type === 'spread')
      if (!spread) break
      vacant.push(spread.j)
      spread.type = 'grow'
      spread.j = spread.i
    }
  }
  if (kind === 'Serpent') {
    const i = b.head
    if (!b.fire[i] || !vacant.length) return
    const j = vacant.sort(
      (a, c) =>
        Math.abs((a % 5) - (i % 5)) +
        Math.abs(Math.floor(a / 5) - Math.floor(i / 5)) -
        Math.abs((c % 5) - (i % 5)) -
        Math.abs(Math.floor(c / 5) - Math.floor(i / 5)),
    )[0]
    replace(i, { i, j, type: 'slither', n: 2 })
  }
  if (kind === 'Furnace' && b.fire[12]) {
    const sources = adjacent(12).filter((i) => b.fire[i] > 1)
    if (sources.length) replace(12, ...sources.map((link) => ({ i: 12, j: 12, link, type: 'siphon' })))
  }
  if (kind === 'Ghost Light' && b.fire[12]) {
    const marked = live
      .filter((i) => i !== 12)
      .sort((a, c) => b.fire[c] - b.fire[a])
      .slice(0, b.t === 'B' ? 3 : 2)
    for (const j of marked) b.intents.push({ i: 12, j, type: 'haunt', n: 3 })
  }
  if (kind === 'Chimney') {
    const routes = lines
      .slice(b.turn % 2 ? 0 : 10, b.turn % 2 ? 5 : 15)
      .map((path) => path.filter((i) => b.fire[i]))
    const [i, ...down] = routes.sort((a, c) => c.length - a.length)[0]
    if (down.length) replace(i, ...down.map((j) => ({ i, j, type: 'gust', n: 3 })))
  }
  if (kind === 'Swarm' && b.fire[b.head] && vacant.length) {
    const i = b.head
    replace(i, ...vacant.slice(0, 2).map((j) => ({ i, j, type: 'brood', n: 2 })))
  }
  if (kind === 'Blackout' && b.fire[b.head]) replace(b.head, { i: b.head, j: b.head, type: 'outage', n: 1 })
}
function outfit(s) {
  const b = s.b
  b.threat = b.t === 'B' ? b.name : b.warning || node(s)?.hazard || null
  if (!b.threat && b.t === 'E') b.threat = b.name === 'Cinder Mill' ? 'Chimney' : 'Blackout'
  b.head = hottest(b)
  if (['Blackout', 'Swarm', 'Serpent'].includes(b.threat)) b.oil = b.oil.filter((i) => i !== b.head)
  if (!s.stage || b.t === 'B' || b.mission === 'watch') return
  // Contracts use an independent stream. Even scouting cannot change future offers.
  if ([2, 9, 17].includes(s.stage) && b.mission === 'fire') {
    const gear = shuffle(
      stream(s, 'freight' + s.stage),
      Object.keys(cargoGear).filter((k) => !has(s, k)),
    )[0]
    if (gear) b.job = { gear, due: 2, cost: s.stage === 17 ? 2 : 1, taken: false }
  } else if (s.stage >= 3 && b.mission === 'fire') {
    const open = ids.filter(
      (i) =>
        !terrain(b, i) &&
        !b.fire[i] &&
        lines.some((l, a) => {
          if (!l.includes(i)) return false
          const p = flightPath(b, a, 'low'),
            k = p.indexOf(i)
          return k > 0 && p.slice(0, k).some((f) => b.fire[f])
        }),
    )
    if (open.length) b.cache = pick(stream(s, 'cargo' + s.stage + s.lane), open)
  }
}
function canHaul(s) {
  const b = s.b
  return !!(s.screen === 'battle' && b.job && !b.job.taken && b.turn === 1 && b.energy >= b.job.cost)
}
function haul(s) {
  if (!canHaul(s)) return
  s.b.energy -= s.b.job.cost
  s.b.job = { ...s.b.job, taken: true }
  s.stats.accepted++
}
function finishOrders(s) {
  const b = s.b
  if (b.job?.taken && b.turn <= b.job.due) {
    s.gear.push(b.job.gear)
    s.stats.delivered++
  }
  if (s.race != null) {
    if (b.turn <= s.race) {
      s.gold += 95
      b.purse = 95
      s.stats.races++
    }
    delete s.race
  }
}
function continueStory(s, q) {
  if (q.chapter == null) return
  if (q.chapter === 2) {
    s.stats.ending = q.name
    return
  }
  const who = node(s).who + 1,
    slot = q.chapter ? s.route[16][1] : s.route[8][0]
  Object.assign(slot, { who, name: contacts[who][0] })
}
function prepareContact(s) {
  const kind = contacts[node(s).who][3]
  if (fieldGear[kind]) s.gift = kind
  if (kind === 'radio' && !has(s, 'radio')) s.gift = 'radio'
  if (kind === 'tow' && !has(s, 'glider')) s.gift = 'glider'
  if (kind === 'night' || kind === 'trade')
    s.gift = pick(stream(s, 'wild' + s.stage), aircraft[s.airframe].cards) + '+'
}
function terms(s) {
  const [name, person, line, offerKind, hp, coins, plate, serial, chapter] = contacts[node(s).who]
  // When a story offers an already installed part, service the plane instead.
  const kind = fieldGear[offerKind] && has(s, offerKind) ? 'rest' : offerKind
  const gift = s.gift,
    part = RELICS[gift]
  const offers = {
    duplicate: 'Copy one card into your deck. Oversize and Short Out also add Ballast.',
    sell: 'Remove one card and earn 26 coins.',
    bet: 'Gain 72 coins.',
    post: 'Gain 65 coins and add Ballast.',
    passengers: 'Heal ' + recovery(s, 6) + ' and add Ballast.',
    race: 'Finish your next mission by turn 2 for 95 coins.',
    radio: 'Install ' + part?.[0] + '. ' + part?.[1],
    gift: 'Install ' + part?.[0] + '. ' + part?.[1],
    tow: 'Install ' + part?.[0] + ' and take Short Out with Ballast.',
    rest: 'Recover ' + recovery(s, 7) + ' health.',
    tune: 'Upgrade one card.',
    trim: 'Remove one card.',
    trade: 'Trade one card for ' + (part ? '' : info(gift).name) + '+.',
    night: 'Take ' + (part ? '' : info(gift).name) + '+ with Ballast.',
  }
  const card =
    kind === 'night' || kind === 'trade' ? gift : kind === 'tow' ? 'short' : CARDS[key(kind)] ? kind : null
  const select = ['trim', 'tune', 'trade', 'sell', 'duplicate'].includes(kind)
  const allowed = (i) =>
    kind === 'duplicate'
      ? !!s.deck[i]
      : kind === 'tune'
        ? !!s.deck[i] && !s.deck[i].endsWith('+')
        : removable(s, i)
  return {
    name,
    plate,
    serial,
    chapter,
    person,
    line,
    kind,
    hp,
    coins,
    card,
    select,
    allowed,
    possible:
      !(fieldGear[kind] && has(s, kind)) &&
      s.hp > hp &&
      s.gold >= coins &&
      (!select || s.deck.some((_, i) => allowed(i))),
    text: fieldGear[kind]
      ? (has(s, kind) ? 'Already fitted · ' : 'Install ') + part[0] + '. ' + part[1]
      : offers[kind] || 'Take ' + info(kind).name + (kind.endsWith('+') ? '+' : '') + '.',
  }
}
function contactAction(s, action, i) {
  if (action === 'safe') {
    heal(s, 1)
    s.screen = 'map'
    return
  }
  const q = terms(s)
  if (action !== 'risk' || !q.possible || (q.select && !q.allowed(i))) return
  s.hp -= q.hp
  s.gold -= q.coins
  continueStory(s, q)
  if (fieldGear[q.kind]) install(s, q.kind)
  else
    switch (q.kind) {
      case 'duplicate':
        acquire(s, s.deck[i])
        break
      case 'sell':
        s.deck.splice(i, 1)
        s.gold += 26
        break
      case 'gift':
      case 'radio':
        s.gear.push(s.gift)
        break
      case 'tow':
        s.gear.push(s.gift)
        acquire(s, 'short')
        break
      case 'race':
        s.race = 2
        break
      case 'bet':
        s.gold += 72
        break
      case 'post':
        s.gold += 65
        acquire(s, 'ballast')
        break
      case 'passengers':
        heal(s, 6)
        acquire(s, 'ballast')
        break
      case 'rest':
        heal(s, 7)
        break
      case 'tune':
        s.deck[i] += '+'
        break
      case 'trade':
        s.deck[i] = s.gift
        break
      case 'trim':
        s.deck.splice(i, 1)
        break
      case 'night':
        acquire(s, s.gift)
        acquire(s, 'ballast')
        break
      default:
        acquire(s, q.card)
    }
  s.stats.deals++
  s.screen = 'map'
}

function canSweep(c) {
  return (info(c).aim === 'line' && !noScoop.includes(key(c)) && c !== 'break') || key(c) === 'cross'
}
function cost(s, c) {
  if (key(c) === 'summit') return Math.max(1, s.b.energy)
  let n = info(c).cost
  return n - Number(n === 2 && !s.b.heavy && has(s, 'atlas'))
}
function reason(s, c) {
  let b = s.b
  if (!b.fire.some(Boolean) && info(c).aim !== 'self') return 'No fires · end turn for the next wave'
  if (!b.fire.some(Boolean) && ['salvo', 'spray', 'mist', 'fog'].includes(key(c)))
    return 'No fires · end turn for the next wave'
  if (key(c) === 'ring' && s.hp < 2) return 'Need 2 health'
  if (['mirror', 'eclipse'].includes(key(c)) && !b.recorded) return 'Aim a line this turn first'
  if (key(c) === 'frame' && (!b.lastCard || key(b.lastCard) === 'frame'))
    return 'Play a different card first'
  if (key(c) === 'volatile' && s.hp <= (c.endsWith('+') ? 1 : 2)) return 'Need more health'
  if (key(c) === 'formation' && !b.plays) return 'Play another card first'
  if (c === 'beacon' && !b.burn.length) return 'Burn a card first'
  if (cost(s, c) > b.energy) return 'Need more energy'
  if (key(c) === 'wind' && !(c.endsWith('+') ? b.double : b.triple))
    return 'Clear ' + (c.endsWith('+') ? 2 : 3) + ' in one play first'
  if (c === 'charge' && s.hp <= 1) return 'Need 2 health'
  return ''
}
function aims(s, c) {
  let b = s.b
  if (reason(s, c)) return []
  if (!b.fire.some(Boolean) && ['salvo', 'spray', 'mist', 'fog'].includes(key(c))) return []
  if (info(c).aim === 'line')
    return lines
      .map((l, i) =>
        flightPath(b, i, c).some((j) => b.fire[j] || (canSweep(c) && b.camps.includes(j))) ? i : -1,
      )
      .filter((i) => i >= 0)
  if (info(c).aim === 'tile')
    return key(c) === 'cross' ? ids.filter((i) => !blockedTile(b, i)) : ids.filter((i) => b.fire[i])
  return [0]
}
function hit(s, log, i, p, automatic = false, source = '@') {
  let b = s.b,
    from = b.fire[i]
  if (!from || !p) return false
  b.fire[i] = Math.max(0, from - p)
  if (recorder) {
    const last = recorder.at(-1),
      amount = from - b.fire[i]
    if (last?.source === source && last.amount) {
      last.amount += amount
      last.targets++
      last.clears += Number(!b.fire[i])
    } else recorder.push({ source, text: '', amount, targets: 1, clears: Number(!b.fire[i]) })
  }
  log.push({ i, from, to: b.fire[i], p })
  if (b.fire[i]) return false
  const frozen = b.ice[i] > 0
  b.ice[i] = 0
  s.stats.clears++
  if (!b.kills++ && has(s, 'spark')) {
    if (automatic) {
      b.bonusDraw++
      note('spark', 'First clear · +1 next draw')
    } else draw(s, 1, 'spark')
  }
  if (frozen && !automatic && !b.rimeUsed && has(s, 'mirrorIce')) {
    b.rimeUsed = true
    draw(s, 1, 'mirrorIce')
  }
  if (frozen && !automatic && b.chill && !b.chilled) {
    b.chilled = true
    b.energy++
    note('thaw', 'Frozen clear · +1 energy')
    if (b.chill > 1) draw(s, 1, 'thaw')
  }
  // Remove the source before recursing. Each square can shatter only once.
  if (frozen && b.powers.rowan) {
    b.future += b.powers.rowan
    note('rowan', 'Next sweep +' + b.powers.rowan)
  }
  if (frozen && has(s, 'crystal')) {
    for (const j of adjacent(i))
      if (b.fire[j]) {
        const at = log.length
        hit(s, log, j, 2, automatic, 'crystal')
        log[at].shard = i
      }
  }
  return true
}
function pathIntersection(a, b) {
  return a.find((i) => b.includes(i))
}
// Shared with the face of the card. Only include repeats known before aiming.
function attackCount(s, c) {
  const { id, aim } = info(c),
    b = s.b,
    u = +c.endsWith('+')
  let attack =
    newAttack.has(id) ||
    [
      'carve',
      'gorge',
      'slalom',
      'dart',
      'wing',
      'sluice',
      'deluge',
      'etch',
      'mirror',
      'split',
      'freight',
      'vortex',
      'ridge',
      'weave',
      'rush',
      'burst',
      'rime',
      'cargo',
      'shock',
      'breach',
      'formation',
      'beacon',
      'low',
      'spot',
      'foam',
      'lift',
      'cross',
      'skim',
      'tidal',
      'gain',
      'salvo',
      'loop',
      'dump',
      'spray',
      'glide',
      'hose',
      'rescue',
      'mist',
    ].includes(id) ||
    (id === 'break' && u)

  return attack
    ? 1 +
        b.echo +
        Number(has(s, 'lamp') && !b.lampUsed) +
        Number(aim === 'tile' && id !== 'cross' && b.sonar && has(s, 'sonar'))
    : 1
}
function sweepBonus(s, c, bank) {
  return (
    s.b.boost +
    bank * (key(c) === 'sluiceway' ? 2 + Number(c.endsWith('+')) : 1) +
    Number(s.b.first && has(s, 'tank'))
  )
}
function play(s, index, a = 0) {
  const b = s.b,
    c = b.hand[index]
  if (s.screen !== 'battle' || !c || !aims(s, c).includes(a)) return
  const { id, aim, burn, cost: base } = info(c),
    u = Number(c.endsWith('+')),
    log = [],
    events = [],
    passes = [],
    before = b.kills
  const energyBefore = b.energy,
    printedHeavy = base >= 2,
    firstHeavy = printedHeavy && !b.pulleyUsed
  if (printedHeavy) b.pulleyUsed = true
  b.hand.splice(index, 1)
  // Lock hand-based attack payloads before on-hit draws, including repeats.
  const heavyLoad = id === 'manifest' ? b.hand.filter((k) => info(k).cost >= 2).length : 0
  const airmail = id === 'airmail' && b.hand.some((k) => key(k) === 'ballast')
  const paid = cost(s, c)
  b.energy -= paid
  if (base === 2 && paid === 1 && has(s, 'atlas') && key(c) !== 'summit')
    note('atlas', 'Discount · save 1 energy')
  note('@', paid ? 'Spend ' + paid + ' energy' : 'Free play')
  const emptyHand = !b.hand.length,
    previous = b.recorded,
    priorBurn = b.lastCard && info(b.lastCard).burn,
    axis = aim === 'line' ? Number(a < 10) : null,
    changed = axis != null && b.lastAxis != null && axis !== b.lastAxis,
    crossing = previous && changed ? pathIntersection(previous.path, flightPath(b, a, c)) : null
  if (axis != null) b.lastAxis = axis
  if (base === 2) b.heavy = true
  s.stats.plays++
  b.plays++
  const path = aim === 'line' ? flightPath(b, a, c) : []
  const signals = []
  const proc = (name) => signals.push(name)
  const wasChilled = b.chilled
  const sweepCard = canSweep(c)
  if (has(s, 'projector') && changed && !b.projectedDraw) {
    b.projectedDraw = true
    const received = draw(s, 1, 'projector')
    proc('Projector · draw ' + received)
  }
  if (has(s, 'computer') && aim === 'line') {
    b.recorded = { path: path.slice(), a }
    note('computer', 'Record line · shield armed')
  }
  let bank = 0
  if (sweepCard) {
    bank = b.banked + b.future
    if (b.banked) note('pump', 'Spend ' + b.banked + ' stored pressure')
    if (b.future) note('@', 'Use +' + b.future + ' stored power')
    b.banked = b.future = 0
    if (bank) proc('Used +' + bank + ' on sweep')
  }
  function power(n) {
    b.powers = { ...b.powers, [id]: n + (b.powers[id] || 0) }
    note(id, 'Power online · ' + b.powers[id])
    proc(info(c).name + ' online')
  }
  function drop(i, p) {
    const old = b.fire[i]
    if (!old) return false
    if (b.ice[i] && has(s, 'pickaxe') && !b.pickUsed) {
      b.pickUsed = true
      p += 5
      note('pickaxe', '+5 targeted power')
      proc('Ice Pick +5')
    }
    const clear = hit(s, log, i, p)
    if (clear && id === 'eddy' && p > old) {
      b.future += p - old
      proc('Eddy +' + (p - old))
    }
    if (clear && old === p && has(s, 'shoes') && !b.shoesUsed) {
      b.shoesUsed = true
      b.echo++
      note('shoes', 'Repeat next attack')
      proc('Horseshoes · repeat next')
    }
    if (clear && has(s, 'backwash') && !b.backwashUsed) {
      b.backwashUsed = true
      b.future += 2
      note('backwash', 'Next sweep +2')
      proc('Backwash +2')
    }
    if (clear && p > old && b.fire.some(Boolean)) {
      const extra = (id === 'cargo' ? p - old : 0) + (has(s, 'piston') ? Math.min(6, p - old) : 0)
      if (extra) {
        const at = log.length
        if (has(s, 'piston'))
          note('piston', 'Overflow +' + Math.min(6, p - old) + (id === 'cargo' ? ' with Cargo' : ''))
        hit(s, log, hottest(b), extra, false, id === 'cargo' ? '@' : 'piston')
        log[at].overflow = i
        proc('Overflow +' + extra)
        if (has(s, 'piston') && !b.valveUsed) {
          b.valveUsed = true
          b.energy++
          note('piston', 'First overflow · +1 energy')
          proc('Bypass +1 energy')
        }
      }
    }
    return clear
  }
  function freeze(i, n) {
    if (b.fire[i]) {
      note('@', 'Freeze for ' + Math.max(n, b.ice[i]))
      b.ice[i] = Math.max(n, b.ice[i])
      if (has(s, 'brine') && !b.brineUsed) {
        b.brineUsed = true
        b.energy++
        note('brine', 'First freeze · +1 energy')
        proc('Brine +1 energy')
      }
      if (has(s, 'ice')) hit(s, log, i, 1, false, 'ice')
      if (b.powers.shelf && !b.shelfUsed) {
        b.shelfUsed = true
        hit(s, log, i, b.powers.shelf, false, 'shelf')
        proc('Ice Shelf')
      }
    }
  }
  function sweep(path, p) {
    const scoopsBefore = b.scoops
    if (recorder && b.boost) {
      const jet = b.burn.reduce((n, c) => (key(c) === 'turbo' ? n + (c.endsWith('+') ? 2 : 1) : n), 0)
      if (jet) note('turbo', 'Sweep +' + jet)
      if (b.boost > jet) note('@', 'Accumulated sweep boost +' + (b.boost - jet))
    }
    p += sweepBonus(s, c, bank)
    passes.push({ start: p })
    note('@', 'Pass ' + passes.length + ' · starts at ' + p)
    if (b.first && has(s, 'tank')) note('tank', 'First sweep +1')
    if (b.first && has(s, 'sextant')) {
      const received = draw(s, 1, 'sextant')
      proc('Sextant · draw ' + received)
    }
    b.first = false
    let blocked = false,
      cleared = false
    for (let [k, i] of path.entries()) {
      if (id === 'stones' && !b.fire[i] && !terrain(b, i)) p++
      if (id === 'gorge' && b.peaks.includes(i)) {
        p += 3 + u
        proc('Ridge +' + (3 + u))
      }
      // A lake lasts for one scoop. Don't waste it if there is nothing downstream.
      if (
        b.lakes.includes(i) &&
        path.slice(k + 1).some((j) => b.fire[j] || (c !== 'break' && b.camps.includes(j)))
      ) {
        b.lakes = b.lakes.filter((j) => j !== i)
        if (b.powers.headwater) {
          b.boost += b.powers.headwater
          note('headwater', 'Scooped · later sweeps +' + b.powers.headwater)
          proc('Headwaters +' + b.powers.headwater)
        }
        if (has(s, 'impeller') && !b.impellerUsed) {
          b.impellerUsed = true
          b.energy++
          note('impeller', 'Scoop · +1 energy')
          proc('Impeller +1 energy')
        }
        note('@', 'Scoop · +2 pass power')
        b.scoops++
        s.stats.scoops++
        p += 2
        events.push({ i, pass: passes.length, kind: 'lake', power: p })
      }
      if (i === b.cache && !b.claimed && cleared) {
        b.claimed = true
        s.stats.caches++
        const received = draw(s, 1)
        s.gold += 24
        events.push({ kind: 'cache', i, received })
        note('@', 'Cache · +24 coins')
        proc('Cache +24 · draw ' + received)
      }
      if (i === b.rail && b.freight && cleared) {
        note('@', 'Train · +1 energy')
        b.freight = false
        b.energy++
        const received = draw(s, 1)
        events.push({ kind: 'rail', i, received })
      }
      if (b.camps.includes(i)) {
        let saved = !blocked && p >= 3
        events.push({ i, pass: passes.length, kind: saved ? 'save' : 'miss', power: p, blocked })
        if (saved) {
          b.camps = b.camps.filter((j) => j !== i)
          b.rescued++
          note('@', 'Crew saved · ' + b.rescued + '/2')
          s.stats.rescues++
          if (b.rescued === 1) {
            note('@', 'Rescue · repeat next attack')
            draw(s, 2)
            b.echo++
          }
        }
      }
      if (b.fire[i]) {
        let old = b.fire[i],
          kill = hit(s, log, i, p)
        if (kill && id === 'heron' && old === p) {
          const received = draw(s, 2 + u)
          proc('Heron · draw ' + received)
        }
        if (!kill) blocked = true
        else cleared = true
        if (id === 'hose') {
          p -= old
          if (p <= 0) break
        }
        if (kill && id !== 'hose') {
          p += id === 'carve' ? 2 : 1
          if (recorder && k + 1 < path.length) note('@', 'Clear → pass power ' + p)
        }
        if (!kill && has(s, 'valve')) {
          p++
          note('valve', 'Survivor · +1 pass power')
        }
      }
    }
    if (scoopsBefore !== b.scoops && has(s, 'shell') && !b.shellUsed) {
      b.shellUsed = true
      note('shell', 'Scoop · freeze surviving fires')
      path.forEach((i) => freeze(i, 1))
      proc('Tide Shell')
    }
  }
  let repeats = attackCount(s, c)
  if (repeats > 1) {
    if (has(s, 'lamp') && !b.lampUsed) {
      b.lampUsed = true
      b.echo++
      note('lamp', 'Repeat attack')
      proc('Storm Lamp')
    }
    if (b.echo) note('@', 'Echo · ' + (b.echo + 1) + ' attacks')
    if (b.echo) proc('Echo ×' + (b.echo + 1))
    b.echo = 0
    if (aim === 'tile' && id !== 'cross' && b.sonar && has(s, 'sonar')) {
      note('sonar', 'Repeat targeted attack')
      proc('Sonar')
      b.sonar = false
    }
  }
  if (id === 'mirror') note('computer', 'Reverse recording')
  if (id === 'mirror')
    b.recorded = {
      path: b.recorded.path.slice().reverse(),
      a: b.recorded.a + (b.recorded.a % 10 >= 5 ? -5 : 5),
    }
  if (['split', 'bridge'].includes(id)) {
    b.extraPaths = [...b.extraPaths, b.recorded]
    note('computer', 'Extra replay queued')
  }
  if (id === 'etch') {
    b.ghostPower = 4 + 2 * u
    note('@', 'Replay power ' + b.ghostPower)
  }
  let payload = b.hand.length * (2 + u)
  while (repeats-- > 0) {
    let kills = b.kills
    switch (id) {
      case 'sluiceway':
      case 'stones':
      case 'bridge':
        sweep(path, 1 + u)
        break
      case 'bleed': {
        if (b.banked) note('pump', 'Spend ' + b.banked + ' on draws')
        const n = b.banked + b.future
        b.banked = b.future = 0
        draw(s, 1 + u + n)
        break
      }
      case 'lantern':
        sweep(path, 2 + u)
        if (b.kills - kills >= 2) {
          b.keep = true
          draw(s, u)
          note('@', 'Retain hand')
          proc('Keep hand')
        }
        break
      case 'cataract':
      case 'magnet':
      case 'gearing':
      case 'rowan':
      case 'daybreak':
        power(1 + u)
        break
      case 'banks':
        sweep(path, 2 + u)
        for (const i of new Set(path.flatMap(adjacent)))
          if (!path.includes(i) && (a < 10 ? Math.floor(i / 5) !== a % 5 : i % 5 !== a % 5))
            hit(s, log, i, 1 + u)
        break
      case 'eddy':
        drop(a, 3 + 3 * u)
        break
      case 'delugeTank':
        b.lakes = b.water.slice()
        note('@', 'Refill lakes')
        {
          const change = 1 + u
          b.future += change
          if (change) note('@', '+' + change + ' next sweep')
        }
        draw(s, u)
        break
      case 'pylon':
        sweep(path, 1 + u)
        if ([3, 6].includes(b.plays)) draw(s, 2 + u)
        break
      case 'viaduct':
        sweep(path, 1 + u + b.freePlays)
        break
      case 'gaggle':
        for (let k = 0; k < 2 && b.hand.length < 9; k++) {
          const copy = u ? 'skim+' : 'skim'
          b.hand.push(copy)
          note('@', 'Add ' + info(copy).name)
          b.prints = [...b.prints, copy]
        }
        break
      case 'outrider':
        drop(a, 2 * (u + b.plays))
        break
      case 'ring':
        drop(a, 2 + 2 * u)
        break
      case 'fork':
        for (let n = 0; n < 1 + (b.plays % 2); n++)
          ids
            .slice()
            .sort((i, j) => b.fire[j] - b.fire[i])
            .slice(0, 2)
            .forEach((i) => hit(s, log, i, 2 + u))
        break
      case 'escape':
        note('@', 'Discard ' + b.hand.length + ' from hand')
        b.discard.push(...b.hand.splice(0))
        freeze(hottest(b), 1 + u)
        draw(s, 3 + u)
        break
      case 'manifest':
        drop(a, 2 + u + (3 + u) * heavyLoad)
        break
      case 'stormgate':
        ids.forEach((i) => hit(s, log, i, 1 + u + b.carry))
        break
      case 'berth':
        b.keep = true
        draw(s, u * 2)
        {
          const change = b.hand.filter((k) => info(k).cost >= 2).length
          b.next += change
          if (recorder)
            recorder.push({ source: '@', text: 'Keep hand · +' + change + ' energy next turn', blind: !!u })
        }
        break
      case 'divide':
        sweep(path, 3 + u)
        if (energyBefore >= 5)
          for (const i of new Set(path.flatMap(adjacent))) if (!path.includes(i)) hit(s, log, i, 2 + u)
        break
      case 'airmail':
        drop(a, 6 + 3 * u)
        if (airmail)
          ids.forEach((i) => {
            if (i !== a) hit(s, log, i, 2 + u)
          })
        break
      case 'cloudbank':
        path.forEach((i) => freeze(i, 1 + u))
        draw(s, Math.floor(b.energy / (2 - u)))
        break
      case 'summit':
        drop(a, paid * (4 + 2 * u))
        break
      case 'frostline':
        path.forEach((i) => freeze(i, 1))
        b.ghostPower += 1 + 2 * u
        note('@', 'Replay power ' + b.ghostPower)
        break
      case 'vector':
        if (previous) previous.path.forEach((i) => hit(s, log, i, 3 + u))
        sweep(path, 1 + u)
        break
      case 'offset':
        sweep(path, 1 + u)
        if (crossing != null) draw(s, 2 + u)
        break
      case 'eclipse':
        b.recorded.path.forEach((i) => freeze(i, 1))
        ids.forEach((i) => {
          if (b.ice[i]) hit(s, log, i, 2 + 2 * u)
        })
        break
      case 'starlit':
        draw(s, u)
        if (changed) {
          const change = 1 + u
          b.energy += change
          if (change) note('@', '+' + change + ' energy')
        }
        break
      case 'beam':
        drop(a, (3 + 2 * u) * (previous?.path.includes(a) ? 3 : 1))
        break
      case 'scope':
        power(4 + 3 * u)
        break
      case 'buoy':
        {
          const change = (1 + u) * path.filter((i) => b.fire[i]).length
          b.future += change
          if (change) note('@', '+' + change + ' next sweep')
        }
        break
      case 'slide':
        drop(a, 3 + u)
        ids.forEach((i) => {
          if (adjacent(i).some((j) => b.peaks.includes(j))) hit(s, log, i, 3 + 2 * u)
        })
        break
      case 'prism':
        {
          const change = 1
          b.echo += change
          if (change) note('@', '+' + change + ' repeat next attack')
        }
        if (b.scoops) {
          draw(s, 2)
          if (u) {
            const change = 1
            b.energy += change
            if (change) note('@', '+' + change + ' energy')
          }
        }
        break
      case 'heron':
        sweep(path, 2 + u)
        break
      case 'snowcap': {
        const last = path.findLast((i) => b.fire[i])
        if (last != null) freeze(last, 1 + u)
        sweep(path, 2 + u)
        break
      }
      case 'vent':
        if (b.ice[a]) {
          const change = 2 + u
          b.energy += change
          if (change) note('@', '+' + change + ' energy')
        }
        drop(a, 2 + 2 * u)
        break
      case 'berg':
        if (drop(a, 4 + 2 * u)) adjacent(a).forEach((i) => freeze(i, 1 + u))
        break
      case 'anchor':
        drop(a, 5 + 3 * u)
        if (b.fire[a]) {
          const change = 1 + u
          b.echo += change
          if (change) note('@', '+' + change + ' repeat next attack')
        }
        break
      case 'hydrant':
        drop(a, 3 + u + (2 + u) * adjacent(a).filter((i) => b.fire[i]).length)
        break
      case 'crane': {
        const k = b.discard.findIndex((x) => info(x).cost >= 2)
        if (k >= 0) {
          b.hand.push(...b.discard.splice(k, 1))
          note('@', 'Retrieve ' + info(b.hand.at(-1)).name)
        }
        {
          const change = 1 + u
          b.energy += change
          if (change) note('@', '+' + change + ' energy')
        }
        break
      }
      case 'tug':
        sweep(path, 2 + u + (1 + u) * s.deck.filter((x) => key(x) === 'ballast').length)
        break
      case 'carousel': {
        const count = b.hand.length
        note('@', 'Discard ' + b.hand.length + ' from hand')
        b.discard.push(...b.hand.splice(0))
        draw(s, count + 1 + 2 * u)
        break
      }
      case 'junction':
        sweep(path, 1 + u + (priorBurn ? 2 + u : 0))
        if (priorBurn) draw(s, 1)
        break
      case 'boiler':
        note('@', b.burns + ' burns this turn → ' + Math.min(4 + 2 * u, b.burns + u) + ' per fire')
        ids.forEach((i) => hit(s, log, i, Math.min(4 + 2 * u, b.burns + u)))
        break

      case 'carve':
      case 'gorge':
      case 'etch':
        sweep(path, 1 + u + Number(id === 'etch'))
        break
      case 'slalom': {
        const start = log.length
        sweep(path, 2 + u)
        if (log.slice(start).some((e) => e.to)) {
          sweep(path.slice().reverse(), 2 + u)
          proc('Switchback')
        }
        break
      }
      case 'headwater':
      case 'governor':
      case 'aurora':
      case 'vane':
        power(1 + u)
        break
      case 'shelf':
        power(3 + 2 * u)
        break
      case 'stator':
        power(4 + 2 * u)
        break
      case 'dart':
        sweep(path, 1 + u)
        if (b.kills > kills) draw(s, 1)
        break
      case 'draft':
        draw(s, (b.plays >= 3 ? 2 : 1) + u)
        break
      case 'wing':
        sweep(path, 2 + u)
        if (b.plays % 3 === 0) {
          sweep(path, 2 + u)
          proc('Wing Pair ×2')
        }
        break
      case 'sluice':
        sweep(path, energyBefore >= 4 ? 4 + 2 * u : 2 + u)
        break
      case 'hold':
        {
          const change = 1
          b.energy += change
          if (change) note('@', '+' + change + ' energy')
        }
        {
          const change = 2 + u
          b.next += change
          if (change) note('@', '+' + change + ' energy next turn')
        }
        {
          const change = 1 + u
          b.bonusDraw += change
          if (change) note('@', '+' + change + ' draw slots next turn')
        }
        proc('Refill +' + (2 + u))
        break
      case 'deluge':
        for (const i of ids) hit(s, log, i, (2 + u) * (energyBefore >= 6 ? 2 : 1))
        break
      case 'mirror':
        for (let i of b.recorded.path) hit(s, log, i, 3 + 2 * u)
        proc('Mirror')
        break
      case 'split':
        sweep(path, 3 + u)
        break
      case 'lure':
        b.fire[a] += 2 - u
        note('@', 'Grow fire +' + (2 - u))
        {
          const change = 3 + 2 * u
          b.future += change
          if (change) note('@', '+' + change + ' next sweep')
        }
        proc('Next sweep +' + (3 + 2 * u))
        break
      case 'mistline':
        path
          .filter((i) => b.fire[i])
          .slice(0, 1 + u)
          .forEach((i) => freeze(i, 1))
        break
      case 'freight':
        for (const i of ids) hit(s, log, i, 3 + u)
        break
      case 'tailwind':
        draw(s, Math.min(3 + 2 * u, path.filter((i) => b.fire[i]).length))
        break
      case 'frame': {
        const copy = u ? key(b.lastCard) + '+' : b.lastCard
        b.hand.push(copy)
        note('@', 'Add ' + info(copy).name)
        b.prints = [...b.prints, copy]
        proc('Copy · ' + info(copy).name)
        break
      }
      case 'raft':
        freeze(a, 1 + u)
        {
          const change = 1 + u
          b.next += change
          if (change) note('@', '+' + change + ' energy next turn')
        }
        break
      case 'short':
        {
          const change = 3 + u
          b.energy += change
          if (change) note('@', '+' + change + ' energy')
        }
        break
      case 'vortex':
        sweep(path, 1 + u)
        sweep(path.slice().reverse(), 1 + u)
        path.forEach((i) => freeze(i, 1))
        break
      case 'ballast':
        if (u) draw(s, 2)
        break
      case 'volatile':
        {
          const change = 2 - u
          s.hp -= change
          if (change) note('@', '−' + change + ' health')
        }
        draw(s, 3 + u)
        break
      case 'ridge':
        sweep(path, 2 + u)
        break
      case 'weave': {
        const pos = log.length
        sweep(path, 1 + u)
        const first = log.slice(pos).find((e) => !e.to && path.includes(e.i))
        if (first) {
          proc('Scissors · cross')
          sweep(crossLine(b, first.i, a < 10), 2 + u)
        }
        break
      }
      case 'rush':
        sweep(path, 1 + u + b.scoops * (2 + u))
        break
      case 'burst': {
        const ice = b.ice[a]
        drop(a, 3 + 2 * u)
        if (ice) {
          adjacent(a).forEach((j) => hit(s, log, j, 4 + 2 * u))
          proc('Icefall')
        }
        break
      }
      case 'rime':
        path.forEach((i) => freeze(i, 1))
        sweep(path, 1 + u)
        break
      case 'thaw':
        b.chill = Math.max(b.chill, 1 + u)
        note('thaw', 'Meltwater online · ' + b.chill)
        break
      case 'cargo':
        drop(a, 9 + 4 * u)
        break
      case 'shock':
        if (drop(a, 5 + 2 * u)) {
          adjacent(a).forEach((j) => hit(s, log, j, 3 + 2 * u))
          proc('Shockwave')
        }
        break
      case 'breach':
        drop(a, b.heavy ? 8 + 4 * u : 3 + 2 * u)
        break
      case 'capacitor':
        {
          const change = 1 + u + Number(b.burn.length >= 2)
          b.energy += change
          if (change) note('@', '+' + change + ' energy')
        }
        break
      case 'formation':
        for (let k = 1; k < b.plays; k++) hit(s, log, hottest(b), 2 + u)
        proc('Formation ×' + (b.plays - 1))
        break
      case 'beacon':
        note(
          '@',
          b.burn.length + ' burned before play → ' + (u + Math.ceil(b.burn.length / 2)) + ' per fire',
        )
        for (let i of ids) hit(s, log, i, u + Math.ceil(b.burn.length / 2))
        proc('Beacon ×' + (u + Math.ceil(b.burn.length / 2)))
        break
      case 'low':
        sweep(path, 1 + u)
        break
      case 'spot':
        drop(a, 2 + 2 * u)
        break
      case 'foam':
        drop(a, 1 + 2 * u)
        freeze(a, 2)
        break
      case 'bank':
        draw(s, 1 + u)
        b.keep = true
        note('@', 'Keep remaining cards next turn')
        break
      case 'wind':
        draw(s, 2 + u)
        {
          const change = 1
          b.energy += change
          if (change) note('@', '+' + change + ' energy')
        }
        break
      case 'lift':
        drop(a, 7 + 3 * u)
        break
      case 'cross':
        sweep(crossLine(b, a, false), 1 + u)
        sweep(crossLine(b, a, true), 1 + u)
        break
      case 'break':
        if (u) sweep(path, 1)
        path.forEach((i) => freeze(i, 1))
        draw(s, 1)
        break
      case 'charge':
        {
          const change = 1 - u
          s.hp -= change
          if (change) note('@', '−' + change + ' health')
        }
        {
          const change = 2
          b.energy += change
          if (change) note('@', '+' + change + ' energy')
        }
        break
      case 'skim':
        sweep(path, 1)
        draw(s, u)
        break
      case 'echo':
        {
          const change = 1 + u
          b.echo += change
          if (change) note('@', '+' + change + ' repeat next attack')
        }
        break
      case 'turbo':
        {
          const change = 1 + u
          b.boost += change
          if (change) note('turbo', '+' + change + ' all sweeps')
        }
        break
      case 'mist':
        for (let i of ids) if (b.ice[i]) hit(s, log, i, 4 + 2 * u)
        draw(s, 1 + u)
        break
      case 'fog':
        ids.forEach((i) => freeze(i, 1 + u))
        break
      case 'scout':
        draw(s, 2 + u)
        break
      case 'tidal':
        sweep(path, 3 + u)
        break
      case 'gain':
        sweep(path, 1 + u)
        draw(s, b.kills - kills)
        break
      case 'relay':
        b.auto += 2 + u
        note('relay', 'Dispatch online · ' + b.auto)
        break
      case 'salvo':
        for (let k = 0; k < 3 + 2 * u; k++) hit(s, log, hottest(b), 2)
        break
      case 'loop':
        sweep(path, 1 + u)
        sweep(path.slice().reverse(), 1 + u)
        break
      case 'dump':
        drop(a, payload)
        note('@', 'Discard ' + b.hand.length + ' from hand')
        b.discard.push(...b.hand.splice(0))
        break
      case 'flare':
        b.fire[a]++
        note('@', 'Grow fire +1')
        draw(s, 2)
        {
          const change = u
          b.energy += change
          if (change) note('@', '+' + change + ' energy')
        }
        break
      case 'spray':
        ids.forEach((i) => hit(s, log, i, 1))
        break
      case 'glide':
        sweep(path, 1 + u + before)
        break
      case 'hose':
        sweep(path, 4 + 2 * u)
        break
      case 'rescue':
        if (drop(a, 2 + 2 * u)) heal(s, 2 + u)
        break
      case 'shift':
        {
          const change = 2 + u
          b.next += change
          if (change) note('@', '+' + change + ' energy next turn')
        }
        draw(s, 1 + u)
        break
      case 'sleet':
        ;[a, ...adjacent(a)].forEach((i) => freeze(i, 1 + u))
        break
    }
  }
  if (!paid) b.freePlays++
  if (id === 'ring' && b.fire[a]) {
    s.hp--
    note('@', '−1 health')
    proc('Ring −1 health')
  }
  if (crossing != null && b.powers.scope) {
    hit(s, log, crossing, b.powers.scope, false, 'scope')
    proc('Dual Scope')
  }
  if (changed && has(s, 'transmitter') && !b.axisUsed) {
    b.axisUsed = true
    draw(s, 1, 'transmitter')
    proc('Transmitter')
  }
  if (burn) b.burns++
  if (burn && b.burns === 1) {
    if (b.sunrise) {
      draw(s, b.sunrise, 'daybreak')
      proc('Daybreak')
    }
    if (has(s, 'exhaustPipe')) {
      b.future++
      note('exhaustPipe', 'First Burn · next sweep +1')
      proc('Afterburn +1')
    }
  }
  if (printedHeavy && b.powers.gearing) {
    b.next += b.powers.gearing
    note('gearing', 'Next energy +' + b.powers.gearing)
    proc('High Gear +' + b.powers.gearing)
  }
  if (energyBefore >= 4 && has(s, 'whistle') && !b.whistleUsed) {
    b.whistleUsed = true
    ids.forEach((i) => hit(s, log, i, 1, false, 'whistle'))
    proc('Whistle')
  }
  if (!before && b.plays === 3 && has(s, 'goggles')) {
    ids.forEach((i) => hit(s, log, i, 2, false, 'goggles'))
    proc('Flight Goggles')
  }
  if (emptyHand && has(s, 'punch') && !b.punchUsed) {
    b.punchUsed = true
    const received = draw(s, 2, 'punch')
    proc('Punch · draw ' + received)
  }
  if (b.powers.vane && aim === 'line' && !b.vaneUsed) {
    b.vaneUsed = true
    for (let i of path.slice().reverse()) hit(s, log, i, b.powers.vane, false, 'vane')
    proc('Crosswind')
  }
  if (has(s, 'primer') && b.plays === 1) {
    hit(s, log, hottest(b), 2, false, 'primer')
    proc('Primer')
  }
  if (has(s, 'ballastBay') && printedHeavy) {
    hit(s, log, hottest(b), 3, false, 'ballastBay')
    proc('Cargo Door')
  }
  if (has(s, 'exhaust') && burn && (b.burn.length + 1) % 3 === 0) {
    b.energy++
    note('exhaust', 'Third Burn · +1 energy')
    proc('Fan +1 energy')
  }
  if (has(s, 'clock') && b.plays === 2 && !base) {
    draw(s, 2, 'clock')
    proc('Split Timer')
  }
  if (printedHeavy && b.powers.governor) {
    draw(s, b.powers.governor, 'governor')
    proc('Governor')
  }
  if (firstHeavy && has(s, 'pulley')) {
    draw(s, 1, 'pulley')
    proc('Pulley')
  }
  if (
    has(s, 'inverter') &&
    b.plays % planeOf(s).interval === 0 &&
    b.plays <= planeOf(s).interval * planeOf(s).pulses
  ) {
    const gain = has(s, 'hotwire') ? (b.plays === 3 ? 2 : 0) : 1
    b.energy += gain
    note('inverter', 'Pulse ' + b.plays + (has(s, 'hotwire') ? '' : ' · +1 energy'))
    if (has(s, 'hotwire')) note('hotwire', gain ? '+2 energy' : 'Pulse only · no energy')
    proc(gain ? 'Inverter +' + gain + ' energy' : 'Hot Wire · spent')
    if (b.powers.magnet) {
      draw(s, b.powers.magnet, 'magnet')
      proc('Magneto')
    }
    if (b.powers.stator) {
      hit(s, log, hottest(b), b.powers.stator, false, 'stator')
      proc('Dynamo')
    }
  }
  if (has(s, 'tubes') && burn && b.burn.length === 1) {
    for (let i of ids) hit(s, log, i, 2, false, 'tubes')
    proc('Tubes · all −2')
  }
  if (b.plays % 3 === 0 && has(s, 'coil') && b.fire.some(Boolean)) {
    hit(s, log, hottest(b), 3, false, 'coil')
    proc('Coil +3')
  }
  if (b.plays === 4 && has(s, 'circuit')) {
    b.energy++
    note('circuit', 'Play 4 · +1 energy')
    const received = draw(s, 2, 'circuit')
    proc('Radio +1 energy · draw ' + received)
  }
  if (!wasChilled && b.chilled) proc('Meltwater +1 energy')
  if (log.some((e) => e.shard != null)) proc('Icebreaker ×' + log.filter((e) => e.shard != null).length)
  // Check after repeats, so a finishing Echo prevents an oil spill.
  for (const i of b.oil) {
    if (!b.fire[i] || b.ice[i] || !log.some((e) => e.i === i)) continue
    const j = adjacent(i).find((j) => !b.fire[j] && !terrain(b, j) && !log.some((e) => e.i === j))
    if (j !== undefined) {
      b.fire[j] = fireSpill(s)
      note('@', 'Oil spill · +' + fireSpill(s) + ' fire')
      events.push({ kind: 'spill', n: fireSpill(s), i: j, source: i })
    }
  }
  b.oil = b.oil.filter((i) => b.fire[i])
  let chain = b.kills - before
  if (chain && has(s, 'recall') && !b.recallUsed) {
    b.recallUsed = true
    b.future++
    note('recall', 'Next sweep +1')
    proc('Return +1')
  }
  b.lastCard = c
  if (chain >= 2 && sweepCard && !b.pumped && has(s, 'pump')) {
    b.pumped = true
    b.banked = Math.min(planeOf(s).limit, chain - 1) + 2 * Number(has(s, 'pressure'))
    note('pump', chain + ' clears · store ' + Math.min(planeOf(s).limit, chain - 1))
    if (has(s, 'pressure')) note('pressure', 'Store 2 extra · this turn')
    if (b.powers.cataract) {
      b.boost += b.powers.cataract
      note('cataract', 'Later sweeps +' + b.powers.cataract)
      proc('Cataract +' + b.powers.cataract)
    }
    proc('Pump · store ' + b.banked)
  }
  if (chain >= 2 && sweepCard && !b.wakeUsed && has(s, 'wake')) {
    b.wakeUsed = true
    b.echo++
    note('wake', 'Repeat next attack')
    const received = draw(s, 1, 'wake')
    proc('Wake · draw ' + received + ' & repeat next')
  }
  s.stats.best = Math.max(chain, s.stats.best)
  if (chain >= 2 && !b.double) {
    b.double = true
    if (has(s, 'refund')) {
      b.energy++
      note('refund', 'First double · +1 energy')
      proc('Flywheel +1 energy')
    }
  }
  if (chain >= 3 && !b.triple) {
    b.triple = true
    if (has(s, 'swift')) {
      const received = draw(s, 2, 'swift')
      proc('Merlin · draw ' + received)
    }
  }
  b[burn ? 'burn' : 'discard'].push(c)
  if (burn) note('@', 'Burn → ' + b.burn.length + ' this battle')
  if (won(b)) victory(s)
  const points = log.reduce((sum, x) => sum + x.from - x.to, 0)
  b.turnDamage += points
  b.turnCards += (b.turnCards ? ' → ' : '') + info(c).name + (u ? '+' : '')
  s.stats.peak = Math.max(s.stats.peak, b.plays)
  if (b.turnDamage > s.stats.record) {
    s.stats.record = b.turnDamage
    s.stats.story = b.name + ' · ' + b.turnCards
  }
  s.stats.signals += signals.length
  return { log, chain, events, signals, points, passes }
}
function active(b, x) {
  if (x.type === 'strike' && (!b.fire[x.link] || b.ice[x.link])) return false
  if (x.i === -1) return true // forecast lightning
  if (!b.fire[x.i] || b.ice[x.i]) return false
  if (x.type === 'siphon') return b.fire[x.link] > 1 && !b.ice[x.link]
  if (x.type === 'haunt') return !b.fire[x.j]
  return ['spread', 'slither', 'brood'].includes(x.type) || b.fire[x.j] > 0
}
function damage(n) {
  return Math.ceil(n / 2)
}
// The optional timeline is a record of the actual resolver. Keep intent eligibility
// and attack strengths locked to the post-aircraft, pre-spread board. Only "next"
// accumulates intensity. The shield absorbs the first eligible point in order.
function smokeRate(s) {
  const b = s.b
  if (!b.smoke) return 0
  if (s.stage < 7) return b.smoke
  return b.turn === 1 ? (s.red ? 3 : 4) : b.smoke
}
function resolve(s, timeline) {
  let b = s.b,
    log = []
  if (has(s, 'tern'))
    ids
      .filter((i) => b.ice[i])
      .sort((a, c) => b.fire[c] - b.fire[a])
      .slice(0, 3)
      .forEach((i) => {
        if (b.ice[i]) hit(s, log, i, 1, true, 'tern')
      })
  const drops = log.length
  hit(s, log, hottest(b), b.auto, true, 'relay')
  if (timeline)
    log.forEach((h, k) =>
      timeline.push({ ...h, type: h.shard != null ? 'shard' : k < drops ? 'tern' : 'auto', j: h.i }),
    )
  b.oil = b.oil.filter((i) => b.fire[i])
  let out = { log, loss: 0, spread: 0, growth: 0, dry: 0 }
  if (won(b)) return out
  let next = b.fire.slice(),
    affected = new Set()
  const shield = Number(has(s, 'shield')) + Number(!!b.recorded && has(s, 'computer'))
  for (let x of b.intents.filter((x) => active(b, x))) {
    const before = out.loss,
      from = next[x.j]
    if (x.type === 'roar') {
      out.loss += x.n
      out.roar = x.n
    } else if (x.type === 'slither' || x.type === 'siphon') {
      const moving = x.type === 'slither',
        i = moving ? x.i : x.link
      const take = moving ? next[i] : Math.min(2, b.fire[i] - 1)
      if (timeline)
        timeline.push({ type: moving ? 'depart' : 'drain', i, j: i, from: next[i], to: next[i] - take })
      next[i] -= take
      next[x.j] += take + (moving ? 2 : 1)
      if (moving) {
        b.head = x.j
        out.moves = (out.moves || 0) + 1
      } else out.growth++
    } else if (x.type === 'outage') {
      b.outage = true
      out.outage = 1
    } else if (x.type === 'surge') {
      out.loss += x.n
      out.surge = x.n
    } else if (x.type === 'strike') {
      out.breach = true
      out.linkCount = (out.linkCount || 0) + 1
      b.intact = false
      out.loss += 3
    } else if (x.type === 'attack') out.loss += damage(b.fire[x.i])
    else {
      next[x.j] += x.n
      if (!affected.has(x.j)) out[b.fire[x.j] ? 'growth' : 'spread']++
      affected.add(x.j)
    }
    if (timeline) {
      const amount = out.loss - before
      const blocked = Math.min(amount, Math.max(0, shield - before))
      timeline.push({
        ...x,
        slot: b.intents.indexOf(x),
        from,
        to: next[x.j],
        amount,
        blocked,
        harm: amount - blocked,
      })
    }
  }
  if (s.black && s.stage >= 3 && (b.turn >= 3 || b.plays >= 5)) {
    const tax = Math.min(3, Math.max(0, b.turn - 2)) + Math.floor(b.plays / 5)
    if (timeline) timeline.push({ type: 'squall', i: -1, j: -1, amount: tax, harm: tax })
    out.squall = tax
  }
  out.dry = Math.max(0, b.turn - 6)
  // Smoke counts fires still burning after the player's and aircraft drops.
  // New ignitions count next turn. It is weather, not a frozen fire's intent.
  if (smokeRate(s)) {
    out.smoke = Math.floor(b.fire.filter(Boolean).length / smokeRate(s))
    if (out.smoke && timeline)
      timeline.push({ type: 'smoke', i: -1, j: -1, harm: out.smoke, amount: out.smoke })
  }
  if (out.dry && timeline) timeline.push({ type: 'dry', i: -1, j: -1, harm: out.dry, amount: out.dry })
  if (b.secondFront) b.secondFront = false
  b.fire = next
  b.oil = b.oil.filter((i) => next[i])
  if (shield && out.loss) out.absorbed = Math.min(shield, out.loss)
  if (out.absorbed) {
    if (has(s, 'shield')) note('shield', 'Blocked 1 damage')
    if (out.absorbed > Number(has(s, 'shield'))) note('computer', 'Blocked 1 damage')
  }
  out.loss = Math.max(0, out.loss - shield) + out.dry + (out.smoke || 0) + (out.squall || 0)
  note('@', 'Incoming · −' + out.loss + ' health')
  if (out.loss >= s.hp)
    s.lastHit = {
      hp: s.hp,
      loss: out.loss,
      smoke: out.smoke || 0,
      dry: out.dry,
      spare: b.hand.some((c) => ['capacitor', 'charge'].includes(key(c)) && !reason(s, c)),
    }
  s.hp = Math.max(0, s.hp - out.loss)
  if (s.hp && b.recorded && has(s, 'computer') && !(b.mission === 'watch' && b.turn >= b.waves)) {
    const marks = []
    const routes = [...b.extraPaths, b.recorded].flatMap((r) => (has(s, 'projector') ? [r, r] : [r]))
    note('computer', 'Replay · ' + routes.length + (routes.length === 1 ? ' pass' : ' passes'))
    if (has(s, 'projector')) note('projector', 'Double replay · flat power')
    if (b.powers.aurora) note('aurora', 'Replay +' + b.powers.aurora + ' · freeze survivors')
    for (const route of routes) {
      let p = b.ghostPower + (b.powers.aurora || 0)
      for (const i of route.path) {
        if (!b.fire[i]) continue
        const k = marks.length
        if (hit(s, marks, i, p, true, 'computer')) {
          if (!has(s, 'projector')) p++
        } else if (b.powers.aurora) b.ice[i] = Math.max(b.ice[i], 2)
        marks[k].ice = b.ice[i]
        marks[k].a = route.a
      }
    }
    b.oil = b.oil.filter((i) => b.fire[i])
    out.replay = marks
    out.echoDamage = marks.reduce((n, h) => n + h.from - h.to, 0)
    if (timeline)
      for (const h of marks) timeline.push({ ...h, type: h.shard != null ? 'shard' : 'ghost', j: h.i })
  }
  return out
}
function endTurn(s) {
  if (s.screen !== 'battle') return
  const out = resolve(s)
  finishTurn(s)
  return out
}
// Called only once, after all effects have landed (immediately in headless play).
function finishTurn(s) {
  const b = s.b
  if (!s.hp) s.screen = 'defeat'
  else if (won(b) || (b.mission === 'watch' && b.turn >= b.waves)) victory(s)
  else {
    b.ice = b.ice.map((x) => Math.max(0, x - 1))
    if (!b.keep) b.discard.push(...b.hand.splice(0))
    start(s)
  }
}
function victory(s) {
  s.stats.battles++
  if (has(s, 'med')) {
    const old = s.hp
    heal(s, 1)
    note('med', s.hp > old ? 'Heal 1' : 'Already at full health')
  }
  finishOrders(s)
  if (s.stage === 21 && s.b.t === 'B') {
    s.screen = 'victory'
    return
  }
  let elite = s.b.t === 'E'
  const perfect = s.b.mission === 'watch' && s.b.intact
  if (perfect) s.stats.towers++
  let bonus = s.b.rescued === 2 || perfect
  let coins = (elite ? 45 : 26) + 18 * Number(has(s, 'gold'))
  if (has(s, 'gold')) note('gold', '+18 coins')
  if (!s.b.energy && has(s, 'coin')) note('coin', 'Empty tank · +20 coins')
  if (!s.b.energy && has(s, 'coin')) coins += 20
  coins += s.b.rescued * 8 + (perfect ? 20 : 0)
  if (s.stage === 1 && s.lane === 2) coins += 18
  s.gold += coins
  note('@', 'Mission pay · ' + coins + ' coins total')
  const boss = s.b.t === 'B'
  if (boss) {
    const old = s.hp
    s.hp = Math.min(24, s.hp + (s.stage === 7 ? 4 : 6))
    if (s.hp > old) note('@', 'Region clear · heal ' + (s.hp - old))
  }
  let gear =
    elite || !s.stage
      ? shuffle(
          stream(s, 'equipment' + s.stage),
          loot.filter((id) => !has(s, id)),
        )[0]
      : null
  if (!s.stage && s.rig) gear = rigs[planes.indexOf(s.airframe)]
  if (gear) install(s, gear)
  s.reward = { coins, bonus: bonus || elite || boss, gear, cards: offer(s, bonus || elite || boss) }
  if (s.stage === 7 || s.stage === 1) {
    s.parts = shuffle(
      stream(s, 'modules' + s.stage),
      modules.filter((id) => !has(s, id)),
    ).slice(0, 3)
    s.screen = 'workshop'
    return
  }
  s.screen = 'reward'
}
function removable(s, i) {
  return (
    !!s.deck[i] &&
    s.deck.length > 6 &&
    s.deck.filter(
      (c, k) =>
        k !== i &&
        (newAttack.get(key(c)) === 2 ||
          [
            'low',
            'spot',
            'foam',
            'lift',
            'cross',
            'tidal',
            'gain',
            'loop',
            'glide',
            'hose',
            'ridge',
            'weave',
            'rush',
            'burst',
            'rime',
            'cargo',
            'shock',
            'breach',
            'salvo',
            'gorge',
            'slalom',
            'wing',
            'sluice',
            'etch',
            'split',
            'vortex',
          ].includes(key(c))),
    ).length >= 2
  )
}
function choose(s, action, i) {
  const leave = () => (s.screen = 'map')
  const upgrade = () => {
    if (s.deck[i] && !s.deck[i].endsWith('+')) {
      s.deck[i] += '+'
      leave()
    }
  }
  switch (s.screen) {
    case 'workshop':
      if (action === 'install' && s.parts[i]) {
        s.gear.push(s.parts[i])
        s.reward.cards = offer(s, s.reward.bonus)
        s.parts = null
        s.screen = 'reward'
      }
      break
    case 'reward':
      if (action === 'reroll' && s.gold >= 15 && !s.reward.rolled) {
        s.gold -= 15
        s.reward.cards = offer(s, s.reward.bonus, s.reward.cards)
        s.reward.rolled = true
      }
      if (action === 'take' && s.reward.cards[i]) {
        acquire(s, s.reward.cards[i])
        leave()
      }
      if (action === 'skip') {
        if (!condition(s, 2)) s.gold += 10
        leave()
      }
      break
    case 'airfield':
      if (fleet.includes(action) && !has(s, action)) {
        s.gear.push(action)
        leave()
      }
      break
    case 'market': {
      let m = s.shop
      if (action === 'buy' && s.gold >= 32 && m.cards[i]) {
        s.gold -= 32
        acquire(s, m.cards[i])
        m.cards[i] = null
      }
      if (action === 'gear' && s.gold >= 65 && m.gear[i]) {
        s.gold -= 65
        install(s, m.gear[i])
        m.gear[i] = null
      }
      if (action === 'remove' && s.gold >= 40 && m.removed < 2 && removable(s, i)) {
        s.gold -= 40
        m.removed++
        s.deck.splice(i, 1)
      }
      if (action === 'leave') leave()
      break
    }
    case 'hangar':
      if (action === 'heal') {
        heal(s, 4)
        leave()
      }
      if (action === 'upgrade') upgrade()
      break
    case 'signal':
      contactAction(s, action, i)
      break
  }
}
if (typeof module !== 'undefined')
  module.exports = {
    recorded,
    serials,
    openContacts,
    editions,
    rigs,
    condition,
    recovery,
    squadrons,
    fieldGear,
    regions,
    border,
    regionFor,
    bosses,
    threats,
    warnings,
    terrainBooks,
    crew,
    contacts,
    cargoGear,
    weatherNames,
    canHaul,
    haul,
    terms,
    frontIntents,
    active,
    terrain,
    aircraft,
    planes,
    planeOf,
    exclusive,
    canSweep,
    risk,
    offer,
    available,
    acquire,
    loot,
    gearAtlas,
    newRun,
    removable,
    flightPath,
    crossLine,
    modules,
    family,
    families,
    blockedTile,
    enter,
    choose,
    info,
    play,
    endTurn,
    finishTurn,
    resolve,
    aims,
    lines,
    node,
    battle,
    ids,
    has,
    reason,
    cost,
    CARDS,
    RELICS,
  }
