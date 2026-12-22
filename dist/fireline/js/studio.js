// All V14 presentation preferences are kept outside the seeded simulation.
const mixSettings = { music: 62, effects: 74, simple3d: false, economy: false }
let film = false
const supplemental = [
  'tidal',
  'gain',
  'salvo',
  'loop',
  'dump',
  'flare',
  'spray',
  'glide',
  'hose',
  'rescue',
  'shift',
  'sleet',
  'relay',
]
function painting(c) {
  const n = supplemental.indexOf(key(c))
  return n < 0 ? info(c).art : n + 64
}
function cardFinish(c, hand) {
  const k = key(c),
    foil =
      exclusive(k) ||
      info(c).text.startsWith('Power') ||
      ['formation', 'beacon', 'freight', 'vortex', 'shock', 'wind'].includes(k)
  let style = foil ? 'foil ' : ''
  if (!hand || reason(s, c) || training) return style
  const b = s.b
  const lights = {
    pylon: [2, 5].includes(b.plays),
    divide: b.energy >= 5,
    stormgate: b.carry >= 2,
    prism: b.scoops,
    airmail: b.hand.some((c) => key(c) === 'ballast'),
    fork: b.plays % 2 === 0,
    viaduct: b.freePlays,
    vector: b.recorded,
    offset: b.recorded,
    beam: b.recorded,
    boiler: b.burns >= 2,
    junction: b.lastCard && info(b.lastCard).burn,
    vent: b.ice.some(Boolean),
    crane: b.discard.some((c) => info(c).cost >= 2),
    wind: true,
    wing: (b.plays + 1) % 3 === 0,
    draft: b.plays >= 2,
    breach: b.heavy,
    capacitor: b.burn.length >= 2,
    formation: b.plays > 2,
    sluice: b.energy >= 4,
    deluge: b.energy >= 6,
    mirror: b.recorded,
    beacon: b.burn.length >= 3,
    frame: b.lastCard,
    glide: b.kills >= 2,
    rush: b.scoops,
    rime: b.ice.some(Boolean),
  }
  if (lights[k] || cost(s, c) < info(c).cost || (canSweep(c) && (b.banked || b.future))) style += ' primed'
  return style
}
function toggleFilm(on) {
  closePart()
  film = on
  clearTip()
  $('instrumentTip').textContent = ''
  $('stage').classList.toggle('film', film)
  $('ui').inert = on || !!fireTurn
  if (on) document.activeElement?.blur()
}
function studioAction(a, i) {
  if (a === 'film') {
    toggleFilm(!film)
    return true
  }
  if (a === 'mix') {
    mixPanel()
    return true
  }
  if (a === 'toggleMix') {
    muted = !muted
    syncMix()
    save()
    mixPanel()
    return true
  }
  if (a === 'lite' || a === 'geometry') {
    const k = a === 'lite' ? 'economy' : 'simple3d'
    mixSettings[k] = !mixSettings[k]
    save()
    mixPanel()
    return true
  }
  if (a === 'albumBase' || a === 'albumPlus') {
    albumPlus = a === 'albumPlus'
    openLog(5)
    return true
  }
  if (a === 'albumOwner') {
    albumOwner = i
    openLog(5)
    return true
  }
  if (a === 'albumFamily') {
    albumFamily = i
    openLog(5)
    return true
  }
  return false
}
function fitGuide() {
  if (pocket.matches) return
  const el = $('guide'),
    side = document.querySelector('.cockpit')
  if (!el || !side) return
  const objective = document.querySelector('.mission')
  objective.classList.remove('broad', 'terse')
  if (objective.offsetTop + objective.offsetHeight > 368) objective.classList.add('broad')
  if (objective.offsetTop + objective.offsetHeight > 401) objective.classList.add('terse')
  flightFloor = objective.offsetTop + objective.offsetHeight
  if (el.offsetTop < side.offsetTop + side.offsetHeight + 12) side.classList.add('slim')
  if (el.offsetTop < side.offsetTop + side.offsetHeight + 12) el.classList.add('dense')
  if (el.offsetTop < side.offsetTop + side.offsetHeight + 8) side.classList.add('mini')
}
function relayStatus(b) {
  const soon = []
  if (s.airframe === 'swift' && b.plays < 6 && b.plays % 3 === 2) soon.push('inverter')
  if (has(s, 'coil') && b.plays % 3 === 2) soon.push('coil')
  if (has(s, 'circuit') && b.plays === 3) soon.push('circuit')
  if (has(s, 'clock') && b.plays === 1) soon.push('clock')
  if (has(s, 'tubes') && b.burn.length === 1) soon.push('tubes')
  if (has(s, 'exhaust') && b.burn.length % 3 === 2) soon.push('exhaust')
  if (has(s, 'lamp') && !b.lampUsed) soon.push('lamp')
  if (has(s, 'goggles') && !b.kills && b.plays === 2) soon.push('goggles')
  if (has(s, 'punch') && !b.punchUsed && b.hand.length === 1) soon.push('punch')
  return soon
}
function highlightInstruments(next, projected) {
  if (training) return
  const b = s.b,
    soon = relayStatus(b),
    p = next.b
  const pilot = document.querySelector('.airReadout')
  if (!pilot) return
  pilot.classList.toggle(
    'hot',
    !!(soon.includes('inverter') || b.banked || (p.recorded && s.airframe === 'specter')),
  )
  const meter = $('energy')
  meter.classList.toggle('charged', !!b.echo || soon.includes('inverter') || soon.includes('circuit'))
  meter.dataset.note = b.echo
    ? '×' + (b.echo + 1) + ' next attack'
    : soon.includes('inverter') || soon.includes('circuit')
      ? has(s, 'hotwire') && soon.includes('inverter') && b.plays === 5
        ? 'Pulse on play'
        : '+' +
          (Number(soon.includes('circuit')) +
            Number(soon.includes('inverter')) * (has(s, 'hotwire') ? (b.plays === 2 ? 2 : 0) : 1)) +
          ' on play'
      : ''
}
function dressStop() {
  $('ui').dataset.stop = s.screen
  const el = document.querySelector('.veil .dialog')
  if (!el) return
  if (s.screen === 'market') el.classList.add('bazaar')
  if (s.screen === 'reward') el.classList.add('draft')
}
let albumPlus = false,
  albumFamily = -1,
  albumOwner = -1
function album() {
  const cards = book.cards
    .filter(
      (c) => albumOwner < 0 || (albumOwner === 4 ? !exclusive(c) : exclusive(c) === planes[albumOwner]),
    )
    .filter((c) => albumFamily < 0 || family(c) === modules[albumFamily])
    .sort((a, b) => info(a).name.localeCompare(info(b).name))
  return (
    '<section class="album"><div class="row albumHead"><h2>Designs · ' +
    book.cards.length +
    ' / ' +
    Object.keys(CARDS).length +
    '</h2>' +
    ['All', ...modules.map((k) => families[k][0])]
      .map((k, i) => btn(k, 'albumFamily ' + (i - 1), i === albumFamily + 1 ? 'good' : ''))
      .join('') +
    btn(albumPlus ? 'Originals' : 'Upgrades +', albumPlus ? 'albumBase' : 'albumPlus', 'orange') +
    '</div>' +
    '<div class="row ownerRow">' +
    ['All aircraft', ...planes.map((k) => aircraft[k].name), 'Shared']
      .map((v, i) => btn(v, 'albumOwner ' + (i - 1), albumOwner === i - 1 ? 'good' : ''))
      .join('') +
    '</div>' +
    (cards.length
      ? '<div class="grid">' + cards.map((c) => card(c + (albumPlus ? '+' : ''))).join('') + '</div>'
      : '<p>Collect these designs in flight to see them here.</p>') +
    '<h2>Equipment · ' +
    book.parts.length +
    '</h2><section class="partsBook">' +
    book.parts.map((id) => gearRow(id)).join('') +
    '</section></section>'
  )
}
let previousTilt
document.addEventListener('pointermove', (e) => {
  const card = e.target.closest('.card.foil,.card.up')
  if (previousTilt && previousTilt !== card) {
    for (const k of ['--ry', '--rx', '--light']) previousTilt.style.removeProperty(k)
  }
  previousTilt = card
  if (card && !busy && !reduced.matches && !mixSettings.economy) {
    const r = card.getBoundingClientRect(),
      u = (e.clientX - r.left) / r.width,
      v = (e.clientY - r.top) / r.height
    card.style.setProperty('--light', Math.round(100 * u) + '%')
    card.style.setProperty('--ry', (u - 0.5) * 13 + 'deg')
    card.style.setProperty('--rx', (0.5 - v) * 9 + 'deg')
  }
  const meter = e.target.closest('[data-gear],[data-hint]'),
    tip = $('instrumentTip')
  if (!meter || busy || film) {
    tip.textContent = ''
    return
  }
  const data = meter.dataset.gear ? RELICS[meter.dataset.gear] : meter.dataset.hint.split('|')
  if (!data) return
  tip.innerHTML = '<strong>' + data[0] + '</strong><p>' + data[1] + '</p>'
  const r = bounds(meter)
  tip.style.left = Math.min(1240, Math.max(18, r.x - 167)) + 'px'
  tip.style.top = (r.y > 480 ? r.y - 90 - tip.offsetHeight : r.y + r.h * 0.5 + 14) + 'px'
})
document.addEventListener('pointerleave', () => {
  $('instrumentTip').textContent = ''
})
function briefPulse(outcome) {
  if (reduced.matches || training) return
  for (const el of document.querySelectorAll('.hot,#energy.charged')) {
    el.animate(
      [
        { filter: 'brightness(1.9)', transform: 'scale(1.08)' },
        { filter: 'brightness(1)', transform: 'scale(1)' },
      ],
      { duration: 380 },
    )
  }
  if (outcome.chain >= 3) {
    const at = anim?.times?.[2] || 0.55
    $('scene').animate([{ scale: '1' }, { scale: '1.017', offset: 0.28 }, { scale: '1' }], {
      delay: at * 560,
      duration: 410,
    })
  }
}
