const saveKey = 'fireline-wild-coast-14'
let master
let s,
  selected = -1,
  target = null,
  preview = null,
  anim = null,
  modal = '',
  muted = false,
  busy = false,
  warning = false,
  toastTimer,
  audioCtx
function resize() {
  if (mobileResize()) return
  let m = Math.min(innerWidth / 1600, innerHeight / 900)
  $('stage').style.transform =
    'translate(' +
    (innerWidth - 1600 * m) / 2 +
    'px,' +
    (innerHeight - 900 * m) / 2 +
    'px) scale(' +
    m +
    ')'
}
onresize = resize
resize()
for (let k of [
  'shore',
  'nightfall',
  'estuary',
  'parts',
  'postcards',
  'hangarcraft',
  'crew',
  'omens',
  'caldera',
  'lavaSea',
  'aircards',
  'wings',
  'kit',
  'divide',
  'range',
  'gridSea',
  'dawnSea',
  'cards',
  'route',
  'hangar',
  'sea',
  'equipment',
])
  $('stage').style.setProperty('--' + k, 'url(' + assets[k] + ')')
function save(pending = false) {
  try {
    localStorage.setItem(
      saveKey,
      JSON.stringify({ s, muted, training, parked, pending, book, mixSettings, activity, schoolPark }),
    )
    warning = false
  } catch {
    warning = true
  }
}
function toast(t) {
  clearTimeout(toastTimer)
  $('toast').textContent = t
  toastTimer = setTimeout(() => ($('toast').textContent = ''), 2000)
}
const pad = (n) => String(n).padStart(2, '0')
const esc = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const icons = {
  camera:
    '<path d="M3 8h6l3-4h8l3 4h6v19H3Z M23 17a7 7 0 1 1-14 0a7 7 0 1 1 14 0" fill-rule="evenodd"/>',
  trees:
    '<path d="M30 2 18 21h5L13 33l17-5 18 5-10-12h5ZM12 12 4 25h3L0 35l14-4 4-6h-3l2-4Zm36 0-6 10 4 4 5 6 9 2-7-9h4ZM2 41l28-10 28 10-28-5Z"/>',
  bolt: '<path d="M18 0 5 19h9l-4 15 17-22H17L25 0Z"/>',
  sound:
    '<path d="M1 11h6l9-8v26l-9-8H1Z"/><path d="M20 10q6 6 0 12m4-17q11 11 0 22" stroke="currentColor" fill="none" stroke-width="3"/>',
  mute: '<path d="M1 11h6l9-8v26l-9-8H1Z"/><path d="m20 11 10 10m-10 0 10-10" stroke="currentColor" stroke-width="3"/>',
  F: '<path fill="#ff681e" d="M13 1c3 9-9 13-8 21 0 6 5 9 10 9-4-4 3-8 2-12 4 4 5 8 2 12 11-3 11-15 4-22 0 4-2 6-3 6 2-6-2-11-7-14Z"/>',
  E: '<path d="m16 2 4 9 11 1-8 7 2 10-9-5-9 5 2-10-8-7 11-1Z"/>',
  M: '<ellipse cx="16" cy="8" rx="13" ry="5"/><path d="M3 12q13 7 26 0v5q-13 7-26 0zm0 8q13 7 26 0v5q-13 7-26 0Z"/>',
  A: '<path d="M14 2h4l1 10 12 5v4l-12-2-1 7 4 2v2H10v-2l4-2-1-7-12 2v-4l12-5Z"/>',
  H: '<path d="M13 12Q9 0 22 2l-5 5 6 5 5-5q1 12-11 10L6 30l-5-5Z"/>',
  menu: '<path d="M2 5h28v4H2zm0 9h28v4H2zm0 9h28v4H2z"/>',
}
const icon = (k) =>
  icons[k]
    ? '<svg viewBox="0 0 ' +
      (k === 'trees' ? '60 42' : '32 32') +
      '" fill="currentColor">' +
      icons[k] +
      '</svg>'
    : '?'
const btn = (label, action, css = '', disabled = false, title = '') =>
  `<button class="btn ${css}" data-a="${action}" ${disabled ? 'disabled' : ''} title="${title}">${label}</button>`
const art = (n) =>
  `<div class="art" style="background-image:var(--${['cards', 'range', 'aircards', 'kit', 'wings', 'shore', 'nightfall', 'estuary', 'parts', 'postcards'][Math.floor(n / 16)]});background-position:${((n % 4) * 100) / 3}% ${(Math.floor((n % 16) / 4) * 100) / 3}%"></div>`
function card(c, a = '', css = '', hand = false) {
  let { name, cost: base, text, plus, art: n } = info(c),
    up = c.endsWith('+'),
    v = hand ? cost(s, c) : base,
    desc = up ? plus : text
  n = painting(c)
  desc = hand ? handDescription(c, desc) : readable(c, desc)
  const copies = hand ? attackCount(s, c) : 1
  const stripe = family(c)
  const own = exclusive(c)
  const hazard =
    risk(c) &&
    !hand &&
    (a.startsWith('take ') || a.startsWith('buy ') || (!modal && s.screen === 'market'))
  const tag = hand
    ? copies > 1
      ? '<span class="stripe loaded">×' + copies + ' attack</span>'
      : ''
    : '<span class="stripe ' +
      stripe +
      (hazard ? ' hazard' : '') +
      '">' +
      (own ? insignia(own) : '') +
      (hazard ? '+ Ballast' : families[stripe][0]) +
      '</span>'
  return `<button data-code="${c}" data-design="${key(c)}" class="card ${cardFinish(c, hand)} ${css} ${up ? 'up' : ''}" ${a ? 'data-a="' + a + '"' : 'tabindex="-1"'}><div class="title" style="font-size:${name.length > 10 ? 21 : 26}px">${name}${up ? '+' : ''}</div><span class="cost ${v < base ? 'discount' : hand && key(c) === 'summit' ? 'variable' : ''}">${v}</span>${art(n).replace('</div>', tag + '</div>')}<div class="desc" style="font-size:${desc.replace(/<[^>]*>/g, '').length > 61 ? 17 : 19}px"><span>${desc}</span></div></button>`
}
const gearArt = { swift: 2, atlas: 4, tern: 13 }
function gearImage(id) {
  if (fieldGear[id]) return art(128 + Object.keys(fieldGear).indexOf(id))
  if (partIds.includes(id)) return art(32 + 4 * partIds.indexOf(id))
  if (cargoGear[id]) return art(48 + Object.keys(cargoGear).indexOf(id))
  if (['impeller', 'tubes', 'pulley'].includes(id))
    return art(77 + ['impeller', 'tubes', 'pulley'].indexOf(id))
  if (gearAtlas[id]) return art(gearAtlas[id])
  if (modules.includes(id)) return art(19 + modules.indexOf(id) * 4)
  let n = ['pump', ...loot].indexOf(id)
  return n < 0
    ? art(gearArt[id])
    : art(n).replace('var(--cards)', 'var(--equipment)').replace('class="art"', 'class="art part"')
}
function gearRow(id, a = '', price = '') {
  let [name, desc] = RELICS[id]
  return `<button class="rowbtn" ${a ? 'data-a="' + a + '"' : ''}>${gearImage(id)}<div><b>${name} ${price}</b>${desc}</div></button>`
}
const rehearsal = {
  'Twin Crowns': specials['Twin Crowns'],
  Firewheel: specials.Firewheel,
  Thunderhead: 'Lightning lands on turns 1 and 2.',
  'Crown Fire': 'The center gives adjacent fires +2. Freeze or clear it.',
  'Lightning Storm': 'One bolt lands after each of the first two turns.',
  Firestorm: 'The marked edge gains +2. Clear or freeze its fires.',
}
const briefing = {
  'Twin Crowns': 'Stop both feeding cores. Freeze one while you break the other.',
  Thunderhead: 'Break the blue links. Keep wide hits for lightning on turns 1–3.',
  Firewheel: 'Opposite edges grow together. Cross the ridge or save a second pass.',
  'Crown Fire': 'Bring Foam or Heavy Lift to stop the center feeding its neighbors.',
  'Lightning Storm': 'Bring sweeps for the new fires. Break blue links before each wave.',
  Firestorm: 'Boost your sweeps. Clear or freeze the glowing edge before it grows.',
}
function header(title) {
  return `<header><div class="panel stat">${icon('trees')}${title}<small class="version${s.red ? ' redflag' : ''}">V14${s.black ? ' · BLACK SKY' + (s.flags ? ' ×' + squadrons.filter((_, i) => s.flags & (1 << i)).length : '') : s.red ? ' · EXPERT' : ''}</small></div>${railMarkup()}<div class="row">
 ${training ? btn(parked ? 'Back to run' : 'Skip tutorial', 'campaign') : ''}${btn('Fleet · ' + s.gear.length, 'fleet')}${btn('Deck · ' + s.deck.length, 'deck')}${btn('?', 'help', 'round', false, 'Field guide')}${btn(icon(muted ? 'mute' : 'sound'), 'mute', 'round', false, 'Toggle sound')}${s.screen === 'battle' && !training ? btn(icon('camera'), 'film', 'round', false, 'Cinematic view · C') : ''}${btn(icon('menu'), 'menu', 'round', false, 'Pause and new run')}
 <div class="panel stat"><span id="life" tabindex="0" data-word="Health|Carried between missions. At zero the run ends. Rest at a hangar to recover."><em>♥</em> ${s.hp}/24</span> <i></i> <span tabindex="0" data-word="Coins|Spend at markets on cards, equipment or removing a card."><span class="gold">◉</span> ${s.gold}</span></div></div></header>`
}
const spreadText = (n) => n + ' new fire' + (n === 1 ? '' : 's')
const pressure = (f) => spreadText(f.spread) + ' · ' + f.growth + ' growing'
const lossText = (n) => (n ? '−' + n : '0')
function forecast(state) {
  return resolve(structuredClone(state))
}
function mission(b) {
  if (b.mission === 'rescue')
    return (
      '<strong>Rescue ' +
      b.rescued +
      '/2</strong><p>Reach both tents at 3+ power, clearing fires on each path. Or put out every fire.</p><span class="goalBonus">' +
      (b.rescued ? 'Save both for an upgrade' : 'First rescue repeats your next attack') +
      '</span>'
    )
  if (b.mission === 'watch')
    return (
      '<strong>Tower watch · ' +
      b.turn +
      '/' +
      b.waves +
      '</strong><p>Survive ' +
      b.waves +
      ' waves. Break blue links at either end to stop 3 ♥.</p><span class="goalBonus">' +
      (b.intact ? 'Online · +1 draw' : 'Tower offline') +
      '</span>'
    )
  if (b.secondFront)
    return '<strong>Two fronts</strong><p>Embers land even if clear. Finish both waves.</p>'
  return '<strong>Clear all fires</strong>'
}
function objective(b) {
  if (b.secondFront) return 'Embers land after turn one even on an empty island. Clear both fronts.'
  return b.mission === 'rescue'
    ? 'Airlift both crews or clear all fires.'
    : b.mission === 'watch'
      ? 'Interrupt the blue links. Survive ' + b.waves + ' waves.'
      : 'Clear all fires before the region falls.'
}
function eventText(e) {
  if (e.kind === 'cache') return 'Cache · 24 coins & draw ' + e.received
  if (e.kind === 'rail') return 'Supply · +1 energy & draw ' + e.received
  if (e.kind === 'lake') return 'Lake +2 → power ' + e.power
  if (e.kind === 'save') return 'Rescue at ' + e.power
  if (e.kind === 'miss')
    return e.blocked ? 'Miss · fire left behind' : 'Pickup needs 3 · have ' + e.power
  if (e.kind === 'spill') return 'Oil spill · new level ' + e.n + ' fire'
}
function forecastPanel(b, f, project) {
  const chips = [
    b.smoke &&
      (!smokeRate(s)
        ? 'Smoke T2'
        : 'Smoke ' + lossText(f.smoke || 0) + ' · 1 per ' + smokeRate(s) + ' fires'),
    f.dry && 'Wind −' + f.dry,
    f.surge && 'Surge −' + f.surge,
    f.squall && 'Black Sky −' + f.squall,
    f.outage && 'Refill −1 E',
    f.roar && 'Strike −' + f.roar,
    f.absorbed && 'Blocked ' + f.absorbed,
    thinRefill(s) && 'Thin Air · next −1 E',
  ].filter(Boolean)
  return (
    '<div class="riskLine ' +
    (f.loss ? '' : 'safe') +
    '" ><b>' +
    (project ? 'Turn end if played' : 'Turn end') +
    '</b><strong>' +
    (f.loss ? lossText(f.loss) + ' ♥' : 'Safe') +
    '</strong></div><div class="pressures">' +
    pressure(f) +
    '</div>' +
    (chips.length ? '<small>' + chips.join(' · ') + '</small>' : '')
  )
}
// A locked target is provisional. Project the fire panel and pilot readout together.
// End Turn always skips that card, so label its separate cost explicitly.
function showProjection(state, f, active) {
  if (training) return
  $('risk').innerHTML = forecastPanel(state.b, f, active)
  if ($('threatNote') && state.b.threat === 'Blackout')
    $('threatNote').textContent = f.outage
      ? warnings.Blackout
      : 'Relay off. No energy lost to it this turn.'
  $('risk').classList.toggle('projected', active)
  const lethal = state.screen === 'battle' && f.loss >= state.hp
  $('risk').classList.toggle('lethal', lethal)
  if (lethal) $('risk').querySelector('b').textContent = 'Lethal at end'

  const panel = document.querySelector('.airReadout span')
  panel.textContent = state.screen === 'battle' ? airReadout(state, f) : 'Mission won'
  panel.classList.toggle('projected', active)
  highlightInstruments(state, active)
  const cost = document.querySelector('#end p')
  if (!cost.dataset.current) cost.dataset.current = cost.textContent
  cost.textContent = active ? lossText(liveForecast.loss) + ' ♥ if skipped' : cost.dataset.current
}
let liveForecast
function renderBattle() {
  let b = s.b,
    n = b.hand.length,
    step = Math.min(208, (n > 5 ? 1242 : 1024) / Math.max(1, n)),
    f = (liveForecast = forecast(s))
  return (
    header((training ? '' : s.stage + 1 + ' · ') + b.name + '<i></i>Turn <em>' + pad(b.turn) + '</em>') +
    `
 ${
   training
     ? '<div id="lesson" class="left panel compact mission"></div>'
     : `<div class="left panel compact mission">
 ${mission(b)}<hr>
 <div id="risk">${forecastPanel(b, f, false)}</div>
 ${frontPanel(b)}${cargoPanel(b)}
 ${s.race != null ? '<p class="gold">Race · Win by turn 2 for 95 coins.</p>' : ''}
 ${btn('Threats & terrain', 'intents')}
 </div>`
 }
 <div id="guide" class="panel compact"></div>
 <div class="intel" hidden>${training ? '<div id="bonuses"></div>' : ''}</div>
 <div id="dock"></div>
 ${cockpit(b, f)}
 ${b.echo && training ? '<div class="echoBanner">ECHO · Next attack ×' + (b.echo + 1) + '</div>' : ''}
 <div id="piles"><button class="back" data-a="draw" data-word="Draw pile|Cards left to draw. When empty, shuffle your discards. Click to inspect.">${icon('trees')}Pile ${b.draw.length}</button><small data-word="Burned|Unavailable until your next mission. Select Discards to inspect.">Burned ${b.burn.length}</small>${btn('Discards ' + b.discard.length, 'discard')}</div>
 <div id="energy" tabindex="0" data-word="Energy|Pay the corner number on a card to play it. Energy remaining / ${s.airframe === 'atlas' ? 'refill cap' : 'normal refill'}. Bonuses can exceed this amount.">${icon('bolt')}${b.energy}/${planeOf(s).capacity}</div>
 <div id="hand" data-n="${n}" style="--cw:${Math.floor(step - 10)}px">${b.hand
   .map((c, i) => {
     let d = i - (n - 1) / 2
     return card(
       c,
       'select ' + i,
       (reason(s, c) ? 'off ' : '') + (i === selected ? 'sel' : ''),
       true,
     ).replace(
       '<button',
       '<button style="left:' +
         (d * step - 105) +
         'px;--angle:' +
         (n > 5 ? 0 : d * 0.88) +
         'deg;--y:' +
         Math.min(7, d * d * 1.7) +
         'px"',
     )
   })
   .join('')}</div>
 <div id="end">${btn(b.mission === 'watch' && b.turn === b.waves && !f.loss ? 'Finish watch' : 'End turn', 'end', 'primary')}<p>${b.mission === 'watch' && !f.loss ? 'Wave safe' : b.keep ? 'Keep hand' : f.loss ? lossText(f.loss) + ' ♥ at end' : 'Refresh hand'}</p></div>
 `
  )
}
function updateGuide() {
  guideContent()
  if (pocket.matches && $('guide')) touchGuide()
}
function guideContent() {
  invalidateTips()
  showAimedHit()
  preview = null
  let b = s.b,
    c = b.hand[selected],
    el = $('guide')
  if (!el) return
  showProjection(s, liveForecast, false)
  $('bonuses').innerHTML = activeState(b)
  document.querySelector('.intel').hidden = true
  el.classList.toggle('aiming', !!c)
  el.classList.remove('dense')
  document.querySelector('.cockpit')?.classList.remove('slim', 'mini')
  el.classList.remove('tight')
  if (!c) {
    predict()
    paintRail()
    let playable = b.hand.some((c) => !reason(s, c))
    if (training) {
      coachPanel()
      el.innerHTML =
        '<h3>' +
        (coach().id ? 'Choose a card' : 'Forecast safe') +
        '</h3><p>' +
        (coach().id
          ? 'Select a card to preview its effect for free.'
          : 'You can end this turn without losing health.') +
        '</p>'
      return
    }
    const idea = b.echo
      ? 'Look for a line you can clear in two passes.'
      : flightHint(s) ||
        (!s.stage
          ? 'Aim with an edge arrow. Cross a lake first to hit harder.'
          : b.mission === 'watch' && !liveForecast.loss
            ? 'Wave safe. Prepare or end turn.'
            : '')
    el.innerHTML = playable
      ? '<h3>Choose a card</h3>' + (idea ? '<p>' + idea + '</p>' : '')
      : '<h3>End turn</h3><p>Refresh energy and cards.</p>'
    if (!playable && canHaul(s))
      el.innerHTML = '<h3>No cards ready</h3><p>View the optional haul or end turn.</p>'
    fitGuide()
    return
  }
  let type = info(c).aim,
    line = type === 'line'
  let html =
    '<div class="row"><h3>' +
    (target != null && !training && info(c).aim !== 'self'
      ? aimLocked
        ? '✓ Locked'
        : 'Preview'
      : info(c).name + (c.endsWith('+') ? '+' : '')) +
    '</h3><button data-a="cancel">×</button></div>'
  if (target == null) html += '<p>' + playAdvice(c, b) + '</p>'
  else {
    let copy = structuredClone(s),
      { result, entries } = recorded(() => play(copy, selected, target))
    if (!result) return
    preview = { s: copy, entries, ...result }
    showAimedHit(c, preview)
    let f = copy.screen !== 'battle' ? { loss: 0, spread: 0, growth: 0 } : forecast(copy),
      won = copy.screen !== 'battle',
      n = result.chain
    preview.forecast = f
    showProjection(copy, f, true)
    if (!training) html += cleanPreview(c, b, preview)
    else {
      if (line) {
        if (!result.signals.length && key(c) !== 'hose' && canSweep(c))
          html += '<p class="small">+' + (key(c) === 'carve' ? 2 : 1) + ' power per clear</p>'
        const reverse = target + (target % 10 >= 5 ? -5 : 5)
        const legal = aims(s, c).includes(reverse)
        html += btn(legal ? '⇄ Reverse' : 'Ridge blocks reverse', 'reverse', '', !legal)
        if (flightPath(b, target, c).length < 5) html += '<div class="small gold">Stops at ridge</div>'
      }
      let unique = [...new Set(result.events.map(eventText))]
      for (let text of unique.slice(0, 3))
        html +=
          '<div class="small ' +
          (/spill|blocks|needs/.test(text) ? 'gold' : 'mint') +
          '">' +
          text +
          '</div>'
      if (copy.b.rescued === 1 && !b.rescued) html += '<div class="small mint">Next attack repeats</div>'
      if (result.signals.length)
        html += '<div class="small proc">' + [...new Set(result.signals)].join(' · ') + '</div>'
      let hits = result.log.map((e) => e.from + '→' + e.to)
      if (!f.replay && hits.length && hits.length <= 5 && unique.length < 2 && result.signals.length < 3)
        html += '<p class="small">' + hits.join(' · ') + '</p>'
      html +=
        '<p><strong>' +
        tally(n, 'clear') +
        '</strong> · ' +
        (won ? 'Mission won' : lossText(f.loss) + ' ♥ at end') +
        '</p>'
      if (!won && !f.replay && unique.length < 3 && result.signals.length < 3)
        html +=
          '<div class="small">' +
          (b.mission === 'watch'
            ? f.breach
              ? 'Tower at risk at turn end'
              : 'Links safe'
            : pressure(f)) +
          '</div>'
      let drawn = copy.b.hand.slice(
        ['escape', 'carousel', 'dump'].includes(key(c)) ? 0 : b.hand.length - 1,
      )
      html +=
        '<div class="small">' +
        copy.b.energy +
        ' energy left' +
        (s.hp !== copy.hp ? ' · ' + copy.hp + ' ♥' : '') +
        (drawn.length
          ? '<br>' +
            (key(c) === 'frame'
              ? 'Copy '
              : key(c) === 'gaggle'
                ? 'Add '
                : key(c) === 'crane'
                  ? 'Retrieve '
                  : 'Draw ') +
            tally(drawn.length, 'card')
          : '') +
        '</div>'
      html += btn(type === 'self' ? 'Play card' : 'Fly pass', 'play', 'primary good')
    }
  }
  predict()
  paintRail()
  el.innerHTML = html
  if (training) coachPanel()
  el.classList.toggle('tight', el.offsetHeight > 385)
  fitGuide()
  let intel = document.querySelector('.intel')
  intel.style.display = ''
  if (!intel.hidden && intel.offsetHeight + intel.offsetTop + 6 > el.offsetTop)
    intel.style.display = 'none'
}
function select(i) {
  let c = s.b.hand[i]
  if (!c) return
  $('toast').textContent = ''
  let why = reason(s, c)
  if (why) {
    toast(why)
    return
  }
  hoverAim = false
  aimLocked = false
  document.querySelector('.payback')?.remove()
  selected = i
  target = info(c).aim === 'self' ? 0 : null
  document.querySelectorAll('#hand button').forEach((el, j) => el.classList.toggle('sel', i === j))
  updateGuide()
}
function aimAt(x, y) {
  if (selected < 0 || busy) return
  let c = s.b.hand[selected],
    type = info(c).aim
  if (type === 'self') return
  let a
  if (pocket.matches) {
    a = touchAim(x, y, c)
    if (a == null) {
      toast(type === 'line' ? 'Tap a lit arrow' : 'Tap a fire')
      return
    }
  } else if (type === 'line') {
    let near = aims(s, c).find((n) => {
      let [u, v] = port(n)
      return Math.hypot(u - x, v - y) < 33
    })
    if (near == null) {
      toast('Pick a mint arrow at the edge')
      return
    }
    a = near
  } else {
    a = aims(s, c).find((i) => {
      let [u, v] = xy(i)
      return Math.abs(u - x) / W + Math.abs(v - y) / H <= 1
    })
    if (a == null) return
  }
  if (a === target && !hoverAim && !pocket.matches) {
    commit()
    return
  }
  hoverAim = false
  aimLocked = true
  sound(5)
  target = a
  updateGuide()
}
let aimLocked = false,
  hoverAim = false
document.addEventListener('pointermove', (e) => {
  if (
    pocket.matches ||
    film ||
    aimLocked ||
    busy ||
    modal ||
    s.screen !== 'battle' ||
    selected < 0 ||
    e.pointerType === 'touch' ||
    e.target !== $('ui') ||
    info(s.b.hand[selected]).aim === 'self' ||
    training
  )
    return
  let r = $('stage').getBoundingClientRect()
  let x = ((e.clientX - r.left) * 1600) / r.width,
    y = ((e.clientY - r.top) * 900) / r.height
  const tile = info(s.b.hand[selected]).aim === 'tile'
  let found = aims(s, s.b.hand[selected]).find((a) => {
    if (tile) {
      const [u, v] = xy(a)
      return Math.abs(x - u) / W + Math.abs(y - v) / H <= 1
    }
    let [u, v] = port(a)
    return Math.hypot(x - u, y - v) < 28
  })
  // A transient arrow preview must not survive onto an unrelated tile.
  if (
    found == null &&
    hoverAim &&
    (tile ||
      ids.some((i) => {
        const [u, v] = xy(i)
        return Math.abs(x - u) / W + Math.abs(y - v) / H < 1
      }))
  ) {
    target = null
    hoverAim = false
    updateGuide()
    return
  }
  if (found != null && target !== found) {
    target = found
    hoverAim = true
    updateGuide()
  }
})
function resetSelection() {
  hoverAim = false
  aimLocked = false
  selected = -1
  target = null
  preview = null
}
function commit() {
  if (!preview || busy) return
  let c = s.b.hand[selected],
    type = info(c).aim,
    { log, chain } = preview
  let path =
    key(c) === 'mirror'
      ? preview.s.b.recorded.path
      : type === 'line'
        ? flightPath(s.b, target, c)
        : [type === 'tile' ? target : (log[0]?.i ?? 12)]
  if (training && !coach().good) {
    toast(coach().ask)
    return
  }
  clearTip()
  closePart()
  const before = takeHand(selected)
  rememberClears(preview)
  const outcome = preview
  scorePlay(outcome)
  let next = preview.s
  function land() {
    anim = null
    busy = false
    s = next
    landCard(c, outcome)
    if (training) advanceLesson()
    resetSelection()
    render()
    if (!training && s.screen === 'battle') payback(outcome)
    dealHand(training?.step === 5 ? [] : before)
    if (training?.step === 5) toast('First flight complete · Next up, rescue')
    if (training?.step === 5) [0, 7, 12, 16].forEach((n, i) => sound(n, 0.52, i * 0.105))
  }
  sound(-5)
  briefPulse(preview)
  if (reduced.matches || (type === 'self' && !log.length)) {
    land()
    sound(7, 0.3, 0.09)
    return
  }
  anim = {
    path,
    scout: ['tailwind', 'buoy', 'starlit'].includes(key(c)),
    signals: preview.signals,
    log,
    chain,
    events: preview.events,
    time: performance.now(),
    rate: 1.52,
    duration: path.length === 1 ? 1050 : 1490,
  }
  scheduleDrops()
  if (preview.events.some((e) => e.kind === 'save'))
    [7, 10, 12, 19].forEach((n, i) => sound(n, 0.4, 0.58 + i * 0.07))
  busy = true
  closeGap(selected, before)
  water()
  for (let i = 0; i < Math.min(7, chain); i++)
    sound([0, 3, 7, 10, 12, 19, 24][i], 0.43, anim.times.filter((_, k) => !log[k].to)[i] / anim.rate)
  setTimeout(land, anim.duration / anim.rate)
}
// Scout each reachable leg on a private RNG copy. These are the real opening threats.
function scouting() {
  return s.route[s.stage + 1]
    .map((n, i) => {
      if (!n || Math.abs(s.lane - i) > 1) return ''
      let q = structuredClone(s)
      enter(q, i)
      let detail = {
        H: 'Heal ' + recovery(q, 4) + ' or upgrade a card.',
        M:
          n.t === 'M' && q.shop
            ? 'Stocks ' +
              q.shop.gear.map((g) => RELICS[g][0]).join(' & ') +
              ' · ' +
              q.shop.cards
                .slice(0, 2)
                .map((c) => info(c).name)
                .join(', ') +
              '…'
            : 'Dockside market',
        A: 'Add one support aircraft.',
        X:
          n.t === 'X'
            ? (n.who >= openContacts ? 'Story ' + (contacts[n.who][8] + 1) + '/3 · ' : '') +
              crew[contacts[n.who][1]][0] +
              ' · ' +
              terms(q).text
            : '',
      }[n.t]
      if (q.screen === 'battle') {
        let f = forecast(q)
        detail =
          (q.b.mission === 'watch'
            ? 'Watch ' + q.b.waves + ' waves' + (q.stage === 1 && i === 2 ? ' (+18 coins)' : '') + ' · '
            : q.b.mission === 'rescue'
              ? 'Air rescue · '
              : '') +
          q.b.fire.filter(Boolean).length +
          ' fires · ' +
          lossText(f.loss) +
          ' ♥ if idle'
        if (q.b.mission === 'watch')
          detail +=
            ' · ' +
            q.b.lakes.length +
            ' lake' +
            (q.b.lakes.length === 1 ? '' : 's') +
            ' · ' +
            q.b.fire.reduce((a, x) => a + x, 0) +
            ' intensity'
        if (q.b.mission !== 'watch')
          detail += q.b.grid ? (q.b.oil.length ? ' · Linked & oil fires' : ' · Linked fires') : ' · Oil'
        if (q.b.peaks.length)
          detail += ' · ' + q.b.peaks.length + ' ridge' + (q.b.peaks.length === 1 ? '' : 's')
        if (q.b.secondFront) detail += ' · Two fronts'
        if (q.b.threat) detail += ' · ' + q.b.threat
        if (q.b.job) detail += ' · Haul ' + RELICS[q.b.job.gear][0]
        if (q.b.cache != null) detail += ' · Cache'
        if (n.t === 'E') detail += '<br>' + specials[n.name] + ' Win a part and a premium draft.'
      }
      return (
        '<button class="scout" ' +
        (q.screen === 'battle' ? 'data-scout="' + i + '" ' : '') +
        'data-a="go ' +
        i +
        '"><b>' +
        (n.name === types[n.t] ? n.name : types[n.t] + ' / ' + n.name) +
        '</b><div class="small">' +
        detail +
        '</div></button>'
      )
    })
    .join('')
}
function routeMap() {
  let roads = '',
    pins = ''
  const base = s.stage >= 15 ? 16 : s.stage >= 7 ? 8 : 0
  const pos = (z, i) => [
    770 + (i - 1) * 256 + Math.round(58 * Math.sin(z * 0.93)),
    762 - (z - base) * (base === 16 ? 119 : 88),
  ]
  s.route.forEach((row, z) =>
    row.forEach((n, i) => {
      if (!n || z < base || z >= base + 8) return
      let [x, y] = pos(z, i),
        done = s.path[z] === i,
        next = z === s.stage + 1 && Math.abs(s.lane - i) <= 1
      if (z > base)
        for (let j = 0; j < 3; j++)
          if (s.route[z - 1][j] && Math.abs(i - j) <= 1) {
            let [u, v] = pos(z - 1, j)
            roads += `<path d="M${x} ${y} L${u} ${v}" stroke="${(done || next) && s.path[z - 1] === j ? '#ffab15' : '#ffe7beac'}" stroke-dasharray="2 12" stroke-linecap="round" stroke-width="6"/>`
          }
      pins += `<button title="${types[n.t]} • ${n.name}" data-a="go ${i}" class="node ${n.who >= openContacts && next ? 'storyStop ' : ''}${done ? 'done' : next ? 'next' : ''}" style="left:${x}px;top:${y}px;${z <= s.stage && !done ? 'opacity:.48' : ''}" ${next ? '' : 'disabled'}>${done ? '✓' : icon(n.t === 'B' ? 'F' : n.t)}${next || n.t === 'B' ? '<span>' + n.name + '</span>' : ''}</button>`
    }),
  )
  return (
    header(
      ['I · The Narrows', 'II · The Divide', 'III · Ashfall Strait'][regionFor(base)] +
        ' <i></i> Stop ' +
        pad(s.stage + 2) +
        '/22',
    ) +
    `<svg width="1600" height="900" style="filter:drop-shadow(0 2px 3px #02181a)">${roads}</svg>${pins}
 ${training ? '' : landfall(base)}
 <div class="panel compact right" style="top:auto;bottom:40px;width:325px">${training ? '<strong>Flight school · 03</strong><h3>Chart a course</h3><p>Pick any glowing stop for the tower drill. In a run, each route has its own risks and rewards.</p><p>Visit a market to buy cards and parts or remove a card.</p>' : `<h3>Chart a course</h3><p>Pick a stop here or on the map.</p>${scouting()}<p class="small">Hover for layouts. Hearts show damage if you skip turn one.</p>`}</div>`
  )
}
const wrap = (content, w = 950) =>
  '<div class="veil"><div class="panel dialog center stack" style="width:' +
  w +
  'px">' +
  content +
  '</div></div>'
const tally = (n, label) => n + ' ' + label + (n === 1 ? '' : 's')
function stops() {
  let { screen: t, shop: m, reward: r, stats: q } = s
  if (t === 'home' || t === 'graduated') return welcome(t === 'graduated')
  if (t === 'map') return routeMap()
  let top = header('Stop ' + (s.stage + 1) + ' <i></i> ' + node(s).name)
  if (t === 'workshop') return top + workshop()
  if (t === 'reward')
    return (
      top +
      wrap(`<strong>${s.b.mission === 'watch' ? (s.b.intact ? 'Tower secured' : 'Watch over') : s.b.mission === 'rescue' ? s.b.rescued + ' airlifted · ' + (2 - s.b.rescued) + ' by road' : 'All clear'} · +${r.coins} coins${r.bonus ? ' · upgrade earned' : ''}</strong><h1>Choose a card</h1>${reportCargo(s.b)}${training ? '<p>Pick one for your practice deck or skip for coins. A + means upgraded.<br>Parts install automatically. Open Fleet to inspect them.</p>' : ''}
 ${r.gear ? '<div class="row">' + gearImage(r.gear) + '<div><b class="mint">Installed · ' + RELICS[r.gear][0] + '</b><p>' + RELICS[r.gear][1] + '</p></div></div>' : ''}
 <div class="row" style="gap:28px;margin:12px">${r.cards.map((c, i) => card(c, 'take ' + i)).join('')}</div>
 ${hazardNote(r.cards)}
 <div class="row">${training ? '' : btn(r.rolled ? 'Rerolled' : 'Reroll + exclusive · ◉ 15', 'reroll', '', r.rolled || s.gold < 15)}${btn(condition(s, 2) ? 'Skip · no coins' : 'Skip · +10 coins', 'skip')}</div>`)
    )
  if (t === 'market')
    return (
      top +
      wrap(
        `<div class="shopHead"><div class="row">${officer(4)}<div><strong>Len Ward · Station ${pad(s.stage + 1)}</strong><h2>Dockside market</h2></div></div><span>◉ ${s.gold}</span></div><div class="row" style="gap:24px;margin:12px 0">${m.cards.map((c, i) => (c ? '<div class="stack">' + card(c, s.gold >= 32 ? 'buy ' + i : '') + btn('◉ 32 · Buy', 'buy ' + i, '', s.gold < 32) + '</div>' : '<div style="width:210px">Sold</div>')).join('')}</div>
 ${hazardNote(m.cards)}
 <div class="row">${m.gear.map((id, i) => (id ? gearRow(id, 'gear ' + i, ' · ◉ 65') : '')).join('')}</div>
 <div class="row">${btn(m.removed === 2 ? 'Service complete' : 'Remove · ◉ 40 (' + (2 - m.removed) + ' left)', 'removeMenu', '', m.removed >= 2 || s.gold < 40 || s.deck.length <= 6)}${btn('Depart', 'leave', 'orange')}</div>`,
        1100,
      )
    )
  if (t === 'hangar' || t === 'airfield')
    return (
      top +
      `<div class="panel side stack"><strong>${planeOf(s).name} ${planeOf(s).number} · Station ${pad(s.stage + 1)}</strong>
 ${t === 'airfield' ? '<h2>Choose support</h2><p>Keep your main aircraft. Add one support aircraft for this run.</p>' + fleet.map((id) => gearRow(id, id)).join('') : '<h2>Hangar service</h2><p>The last ferry leaves at dusk. Choose one service.</p>' + btn('Recover ' + recovery(s, 4) + ' health', 'heal', 'primary') + btn('Upgrade a card', 'upgradeMenu', 'primary good')}</div>`
    )
  if (t === 'signal') return top + signalPanel()
  return closingFlight(t === 'victory')
}
function show(id) {
  clearTip()
  modal = id
  let content = '',
    b = s.b
  switch (id) {
    case 'menu':
      content = `<div class="center stack"><h1>Fireline V14</h1><strong>${regions[regionFor(s.stage)]} · ${warning ? 'Storage unavailable' : 'Autosaved'}</strong><p>Seed ${esc(s.seed)}${s.rig ? ' · ' + RELICS[rigName(s.airframe)][0] : ''}</p>${flagText(s)}${btn('Resume', 'close', 'primary good')}${pocket.matches ? btn('Deck · ' + s.deck.length, 'deck') + btn('Fleet · ' + s.gear.length, 'fleet') + (training ? btn(parked ? 'Back to run' : 'Skip tutorial', 'campaign') : '') : ''}${btn('Sound & display', 'mix')}${training ? '' : btn('Flight log · Daily · Colors', 'log')}${btn('Field guide', 'help')}${btn(training ? 'Restart flight school' : 'Replay flight school', 'school')}${training ? btn(parked ? 'Resume campaign' : 'Skip tutorial', 'campaign') : btn('Home', 'title') + btn('New game', 'restart')}<a class="btn" href="/">Game channels</a></div>`
      break
    case 'restart':
      content = `<div class="center stack"><h2>Replace this run?</h2><p>Leave blank for a fresh route.</p><input id="seed" placeholder="Optional seed" maxlength="36">${btn('Start new run', 'new', 'primary')}${btn('Cancel', 'close')}</div>`
      break
    case 'help':
      content = `<div style="max-width:830px"><h2>Field guide</h2>
  <p>${pocket.matches ? 'Tap any part at the top to see its effects. Tap the log to review the sequence.' : 'Hover or focus the top strip. Click to pin the sequence. Esc closes it. C toggles cinema.'} Mint predicts a trigger, ? depends on aim and gold shows what fired.</p>
  <p>${pocket.matches ? 'Tap any tile before choosing a card to inspect it. Tap a selected card again for details. Swipe through hands larger than five cards.' : 'Hover over a tile or badge to read it.'} During the fire turn, choose Skip to finish immediately.</p><p>Read the mission ${pocket.matches ? 'by tapping the objective' : 'at left'}. Airlift both crews or clear the island for road evacuation. During tower watch, survive the listed waves. Elsewhere clear all fires. Health carries between stops.</p>
  <p><strong>1 · Pick a card</strong><br>Pay the number in the corner. You refill ${planeOf(s).energy} energy and draw 5 each turn, up to 9 in hand. Check Fleet for part and weather changes. Discards reshuffle when needed. Burn removes a card for this battle only. Powers stay on for this battle. An upgrade or additional copy can improve the effect.</p>
  <p><strong>2 · Aim and preview</strong><br>Tap a fire or a mint edge arrow. A sweep hits fires in order. Power is the number you subtract from each fire. At zero, the fire goes out. Each clear adds 1 power for the rest of a normal sweep. Cross a lake before a fire or crew for +2 power once. Reach a tent with 3 power and a clear approach to rescue its crew. A double or triple means clearing 2 or 3 tiles in one play.</p>
  <p><strong>3 · Commit</strong><br>Tap Fly pass${pocket.matches ? '' : ' or the same target again'}. End turn resolves threats, then refreshes your hand. An orange heart deals half the intensity rounded up. Each blue link costs 3 health. + means growth. An orange arrow spreads fire. Freeze blocks that fire’s intents. Dry winds cost 1 health on turn 7, then 2, then 3 and so on.</p>
  <p><strong>4 · Build a deck</strong><br>Fit a module after the tower and first boss. Stripes suggest combinations. All cards can trigger any module. A reroll always includes an exclusive. Remove up to two cards per market. Open Fleet to review your starting ability, active powers, support plane and modules.</p>
  <p>Hauls spend energy immediately. Win by the stated turn for the part. A cache pays when a sweep clears a fire before crossing it. Black Sky adds 1 health loss per five plays from stop 4, plus 1 on turn three, 2 on turn four and 3 thereafter.</p>
  <p>Ridges stop sweeps. Fly from the far edge, use High Pass or target a tile. A gulf is empty water. On smoke missions each group of surviving fires costs health even when frozen. Check the mission for the current rate.</p>
  <p class="mint">1–9 select · R reverse · Enter play · E end turn · Esc cancel</p></div>`
      break
    case 'fleet':
      content =
        '<div class="fleetHero">' +
        airPortrait(s.airframe) +
        '<div><strong>Fleet · ' +
        s.gear.length +
        ' systems</strong><h2>' +
        planeOf(s).name +
        ' / E–' +
        planeOf(s).number +
        '</h2><p>' +
        (s.rig
          ? (s.stage ? '' : 'After Pine Sound · ') + RELICS[rigName(s.airframe)][1]
          : planeOf(s).tip) +
        '</p></div></div><div class="stack bay">' +
        flagText(s) +
        (s.screen === 'battle' && Object.keys(b.powers).length
          ? '<h3>Active this battle</h3>' + powerRows(b)
          : '') +
        (s.screen === 'battle' && b.plays
          ? '<p><strong>This turn · ' +
            b.turnDamage +
            ' fire removed</strong><br>' +
            b.turnCards +
            '</p>'
          : '') +
        (s.stats.record
          ? '<p class="mint">Best turn · ' + s.stats.record + ' removed at ' + s.stats.story + '</p>'
          : '') +
        '<section class="partsBook">' +
        s.gear
          .slice()
          .sort((a, b) => Number(modules.includes(b)) - Number(modules.includes(a)))
          .map((id) => gearRow(id))
          .join('') +
        '</section></div>'
      break
    case 'intents': {
      let f = forecast(s)
      content = `<div style="max-width:680px"><h2>Threats & terrain</h2><p>${objective(b)}</p>
 <p><strong>Ridge</strong> Stops a sweep in either direction. High Pass, Needle and Light Bridge cross peaks. Passes fly across sea without scooping.</p>
 <p><strong>Smoke</strong> Counts all fires left after automatic drops and before new fires, even frozen ones. Ignores shields. An EMBER starts a fire at turn end unless you win first.</p>
 <p><strong>Lake</strong> Sweeps scoop once per lake. +2 power applies from that tile onward for one sweep. Standpipe refills lakes.</p>
 <p><strong>Air rescue</strong> Have 3+ power on arrival and put out every fire before the tent on that approach. Earn 8 coins per pickup. Both earn an upgraded draft.</p>
 <p><strong>Oil</strong> Marked fires hit by a card spill a new fire of ${fireSpill(s)} into open space unless cleared or frozen by the end of that play.</p>
 <p><strong>Arc</strong> Each live link strikes for 3. Freeze or clear either end. OFF means a broken link deals no damage. A hit disables the tower’s extra draw.</p><p><strong>ϟ Lightning</strong> +3 starts a level-3 fire at turn end. No immediate health loss.</p><p>${specials[b.threat] || specials[b.name] || 'All fires show their next action.'}</p>
   <p><strong>♥ Attack</strong> Orange attacks scale with intensity. Blue links deal 3 each.</p><p><strong>+ Growth</strong> Adds intensity here.</p><p><strong>Orange arrow</strong> Ignites its destination. A small new fire can start a cascade.</p><p><strong>❄ Freeze</strong> Cancels intents for the marked number of turns. Clearing a fire also stops its action.</p>
   <p>Support drops resolve first. Specter replays after damage and weather, without extra pickups or spills. Boss surges deal rising damage starting on turn 3. From turn 7 dry winds inflict increasing damage.</p><h3 class="mint">Now · ${lossText(f.loss)} health · ${f.spread} new · ${f.growth} growths</h3></div>`
      break
    }
    default: {
      let a = id === 'draw' ? b.draw.slice().sort() : id === 'discard' ? b.discard : s.deck,
        upgrade = id === 'upgradeMenu' || (id === 'riskMenu' && terms(s).kind === 'tune')
      let action = { removeMenu: 'remove', upgradeMenu: 'upgrade', riskMenu: 'risk' }[id]
      content =
        '<h2>' +
        {
          draw: 'Draw pile · unordered',
          discard: 'Discards',
          deck: 'Your deck',
          removeMenu: 'Remove one · 40 coins · Keep 6 cards & 2 reusable attacks',
          upgradeMenu: 'Choose an upgrade',
          riskMenu: id === 'riskMenu' ? terms(s).text : '',
        }[id] +
        '</h2>' +
        (id === 'deck' && !training
          ? '<div class="row">' +
            modules
              .map(
                (m) =>
                  '<span class="stripe ' +
                  m +
                  '">' +
                  families[m][0] +
                  ' · ' +
                  s.deck.filter((c) => family(c) === m).length +
                  (has(s, m) ? ' ✓' : '') +
                  '</span>',
              )
              .join('') +
            '</div>'
          : '') +
        (upgrade ? '<p>Showing upgraded cards. Click one to fit it.</p>' : '') +
        '<div class="grid">' +
        a
          .map((c, i) =>
            (id === 'riskMenu' && !terms(s).allowed(i)) ||
            (upgrade && c.endsWith('+')) ||
            (id === 'removeMenu' && !removable(s, i))
              ? ''
              : card(c + (upgrade ? '+' : ''), action ? action + ' ' + i : ''),
          )
          .join('') +
        '</div>'
      if (id === 'riskMenu' && terms(s).kind === 'trade') {
        content =
          '<div class="swapView"><div class="offerMount"><small>Receive</small>' +
          inspectableCard(terms(s).card) +
          '</div><div>' +
          content +
          '</div></div>'
      }
      if (id === 'discard')
        content +=
          '<h3>Burned · ' +
          b.burn.length +
          '</h3><div class="grid">' +
          b.burn.map(inspectableCard).join('') +
          '</div>'
      if (!a.length) content += '<p>Empty</p>'
    }
  }
  $('modal').innerHTML =
    '<div class="dialog panel ' + id + 'Dialog">' + btn('×', 'close', 'round close') + content + '</div>'
}
function hide() {
  const muteIcon = document.querySelector('[data-a="mute"]')
  if (muteIcon) muteIcon.innerHTML = icon(muted ? 'mute' : 'sound')
  modal = ''
  $('modal').innerHTML = ''
  scoreScene()
}
function render() {
  $('stage').dataset.screen = s.screen
  dismissWord()
  closePart()
  potential = null
  $('instrumentTip').textContent = ''
  clearTip()
  if (s.screen !== 'battle') $('toast').textContent = ''
  if (curtain?.run !== s) curtain = null
  chart()
  save()
  let battleNow = s.screen === 'battle'
  $('ui').classList.toggle('full', battleNow && s.b.hand.length > 5)
  $('world').style.backgroundImage =
    'var(--' +
    (battleNow
      ? seaName(s.b)
      : s.screen === 'victory'
        ? 'dawnSea'
        : s.screen === 'defeat'
          ? 'lavaSea'
          : ['hangar', 'airfield', 'market', 'home', 'graduated'].includes(s.screen)
            ? 'hangar'
            : s.stage >= 15
              ? 'caldera'
              : s.stage >= 7
                ? 'divide'
                : 'route') +
    ')'
  ctx.clearRect(0, 0, 1600, 900)
  $('ui').innerHTML = battleNow ? renderBattle() : stops()
  $('ui').classList.toggle('inAir', battleNow)
  if (pocket.matches) mountTouchUI()
  $('storageFlag').hidden = !warning
  if (battleNow) updateGuide()
  else {
    if (film) toggleFilm(false)
    paintRail()
  }
  scoreScene()
  dressStop()
}
let lastEnd = -Infinity
function action(a, i) {
  if (busy) return
  if (a !== 'mix') $('instrumentTip').textContent = ''
  closePart()
  if (a === 'end' && (s.screen !== 'battle' || performance.now() - lastEnd < 460)) return
  if (training && a === 'end' && coach().id) {
    toast(coach().ask)
    return
  }
  sound(-8, 0.075)

  if (arrivalAction(a)) return
  if (studioAction(a, i)) return
  if (archiveAction(a, i)) return
  if (fieldActions(a, i)) return
  if (dispatchAction(a, i)) return
  if (schoolAction(a, i)) return
  if (
    [
      'fleet',
      'menu',
      'deck',
      'help',
      'intents',
      'discard',
      'draw',
      'restart',
      'upgradeMenu',
      'removeMenu',
      'riskMenu',
    ].includes(a)
  ) {
    show(a)
    return
  }
  switch (a) {
    case 'close':
      hide()
      return
    case 'mute':
      muted = !muted
      syncMix()
      render()
      return
    case 'select':
      if (pocket.matches && (i === selected || reason(s, s.b.hand[i])))
        return inspectTouchCard(s.b.hand[i])
      select(i)
      return
    case 'cancel':
      resetSelection()
      render()
      return
    case 'reverse':
      if (target != null && selected >= 0 && info(s.b.hand[selected]).aim === 'line') {
        aimLocked = true
        hoverAim = false
        const other = target + (target % 10 >= 5 ? -5 : 5)
        if (!aims(s, s.b.hand[selected]).includes(other)) return
        target = other
        updateGuide()
      }
      return
    case 'play':
      commit()
      return
    case 'go':
      sortie(() => enter(s, i))
      break
    case 'retry':
      $('toast').textContent = ''
      s = sortie(() =>
        newRun(s.seed, s.red, s.airframe, {
          black: s.black,
          daily: s.daily,
          rig: s.rig,
          flags: s.flags,
        }),
      )
      training = parked = null
      break
    case 'end':
      lastEnd = performance.now()
      return beginFireTurn()
    default:
      if (a === 'gear' && s.gold < 65) {
        toast('Need 65 coins')
        return
      }
      choose(s, a, i)
  }
  hide()
  resetSelection()
  render()
  if (s.screen === 'battle') dealHand([], 90)
}
document.addEventListener('click', (e) => {
  if (film) {
    if (!busy) toggleFilm(false)
    return
  }
  if (fireTurn && e.target.closest('#skipFire')) {
    if (e.detail < 2 || performance.now() - lastEnd > 360) finishFireTurn()
    return
  }
  if (busy) return
  if (overTip(e)) return
  clearTip()
  let el = e.target.closest('[data-a]')
  if (el) {
    let [a, i] = el.dataset.a.split(' ')
    action(a, Number(i))
    return
  }
  if (modal) {
    if (e.target === $('modal')) hide()
    return
  }
  if (s.screen === 'battle' && e.target === $('ui')) {
    if (pocket.matches) return tapBoard(e)
    let r = $('stage').getBoundingClientRect()
    aimAt(((e.clientX - r.left) * 1600) / r.width, ((e.clientY - r.top) * 900) / r.height)
  }
})
document.addEventListener('keydown', (e) => {
  // Numeric route seeds should never switch the selected aircraft.
  if (e.target instanceof HTMLSelectElement && e.key !== 'Escape') return
  if (e.isComposing || (e.target instanceof HTMLInputElement && e.key !== 'Escape')) return
  if (
    !modal &&
    !training &&
    s.screen === 'battle' &&
    (e.key.toLowerCase() === 'c' || (film && e.key === 'Escape')) &&
    !e.repeat
  ) {
    toggleFilm(!film)
    return
  }
  if (film) return
  if (modal === 'dispatch') {
    if (e.key === 'Escape') hide()
    if (/^[1-4]$/.test(e.key)) action('pickHull', +e.key - 1)
    return
  }
  if (s.screen === 'home' || s.screen === 'graduated') {
    if (modal && e.key === 'Escape') hide()
    return
  }
  if (fireTurn && e.code === 'Space' && !e.repeat) {
    e.preventDefault()
    finishFireTurn()
    return
  }
  if (busy || e.repeat) {
    if (e.key === 'Enter') e.preventDefault()
    return
  }
  if (e.key === 'Escape') {
    if (modal) hide()
    else if (curtain?.run === s) returnHome()
    else if (selected >= 0) action('cancel')
    else show('menu')
    return
  }
  if (modal || s.screen !== 'battle') return
  if (/^[1-9]$/.test(e.key)) action('select', +e.key - 1)
  if (e.key.toLowerCase() === 'r') action('reverse')
  if (e.key.toLowerCase() === 'e') action('end')
  if (e.key === 'Enter' && preview && !e.target.matches('[data-part]:focus-visible')) {
    e.preventDefault()
    action('play')
  }
})
function randomSeed() {
  return Math.random().toString(36).slice(2, 9).toUpperCase()
}
try {
  // Copy forward in browsers that share storage between these two local URLs.
  // All subsequent writes go to V14. Never mutate or delete the V13 save.
  const data = JSON.parse(
    localStorage.getItem(saveKey) ?? localStorage.getItem('fireline-wild-coast-13'),
  )
  if (data?.s) {
    if (data.book) book = data.book
    if (data.mixSettings) Object.assign(mixSettings, data.mixSettings)
    activity = data.activity || []
    schoolPark = data.schoolPark || []
    ;({ s, muted, training, parked } = data)
    // A reload during playback consumes the recorded end-turn command once.
    if (data.pending && s.screen === 'battle') {
      landWeather(s.b.turn, recorded(() => endTurn(s)).entries)
      if (training) advanceLesson()
    }
  }
} catch {}
if (!s) s = { screen: 'home' }
render()
if (s.screen === 'battle') dealHand()
requestAnimationFrame(drawScene)
