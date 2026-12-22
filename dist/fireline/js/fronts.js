// HUD and inspection read the resolver's intent objects. Preview can remove
// sources, change available fuel or activate a dormant revival.
const omen = (name, style = '') => {
  const i = threats.indexOf(name)
  if (i < 0) return ''
  return (
    '<div class="omen ' +
    style +
    '" style="background-position:' +
    (i % 3) * 50 +
    '% ' +
    (Math.floor(i / 3) * 100) / 3 +
    '%"><span>' +
    name +
    '</span></div>'
  )
}
function officer(i) {
  return (
    '<div class="officer" style="background-position:' +
    (i % 3) * 50 +
    '% ' +
    (i > 2 ? 100 : 0) +
    '%"></div>'
  )
}
function frontPanel(b) {
  if (!b.threat) return specials[b.name] ? '<p class="gold">' + specials[b.name] + '</p>' : ''
  const hint = warnings[b.threat] || briefing[b.threat] || specials[b.threat]
  return (
    omen(b.threat, 'narrow') +
    '<p id="threatNote">' +
    hint +
    '</p>' +
    (s.stage === 21 ? '<p class="coral">Live source · 4 ♥ each turn</p>' : '')
  )
}
function cargoPanel(b) {
  if (b.job) {
    const job = b.job
    if (job.taken)
      return (
        '<p class="gold">' +
        (b.turn <= job.due
          ? 'Hauling ' + RELICS[job.gear][0] + ' · Win by turn ' + job.due
          : 'Haul expired · No further cost') +
        '</p>'
      )
    if (b.turn === 1)
      return btn(
        'View haul · ' + job.cost + ' energy',
        'job',
        'job',
        false,
        'Spend ' + job.cost + ' now and win by turn ' + job.due + ' to earn a part.',
      )
  }
  if (b.cache != null && !b.claimed)
    return '<p class="gold">Clear before cache on one sweep for 24 coins + draw 1.</p>'
  return ''
}
function markFronts(b, a, t) {
  const purple = '#f8d1ff',
    dark = '#401939',
    light = '#ffd980'
  if (b.cache != null && !b.claimed) {
    const [x, y] = xy(b.cache)
    badgeTile = b.cache
    diamond(b.cache, '#ffd44533', light, 2)
    badge(
      x,
      y - 6,
      a.claimed ? 'LOADED' : 'CACHE',
      a.claimed ? mint : '#513717',
      a.claimed ? ink : light,
      79,
      28,
    )
  }
  let marked = new Set()
  for (const v of b.intents) {
    const { i, j, type } = v
    if (!['slither', 'siphon', 'haunt', 'gust', 'outage', 'brood', 'roar'].includes(type)) continue
    const on = active(a, v),
      hue = type === 'haunt' ? purple : light
    const k = type === 'siphon' ? v.link : j
    let [x, y] = xy(i),
      [x2, y2] = xy(k)
    const mark = (at, dx, dy, txt, color = hue) => {
      badgeTile = at
      badgeIntent = v
      badge(
        xy(at)[0] + dx,
        xy(at)[1] + dy,
        txt,
        near ? dark : ink,
        color,
        Math.max(39, txt.length * 10 + 14),
        22,
      )
      badgeIntent = null
    }
    const near = !!(a.fire[i] && !a.ice[i])
    if (type === 'roar') {
      if (a.fire[i]) mark(i, 45, 18, on ? '♥4' : 'OFF', on ? '#ffac95' : mint)
      continue
    }
    const labels = {
      slither: 'HEAD',
      siphon: 'CORE',
      haunt: 'BEACON',
      gust: 'WIND',
      outage: '−1 E',
      brood: 'HIVE',
    }
    if (!marked.has(i)) {
      mark(i, 0, -39, near ? labels[type] : 'OFF', near ? hue : mint)
      marked.add(i)
    }
    if (type === 'outage' || !near) continue
    if (type === 'haunt') {
      mark(j, 0, -37, on ? 'RISE 3' : 'WISP', purple)
      continue
    }
    if (!on) continue
    if (type === 'siphon' || type === 'gust') {
      mark(k, 0, -37, type === 'gust' ? '+3' : '−' + Math.min(2, a.fire[k] - 1))
    } else mark(j, 0, -4, type === 'slither' ? '→ ' + (a.fire[i] + 2) : '+2')
    if (type === 'siphon') {
      ;[x, y, x2, y2] = [x2, y2, x, y]
    }
    const angle = Math.atan2(y2 - y, x2 - x)
    for (let z of [0.34, 0.57]) {
      const u = z + 0.13 * Math.sin(t * 3)
      chevron(x + (x2 - x) * u, y + (y2 - y) * u, angle, 0.72, hue)
    }
  }
  badgeTile = -1
}
function frontTip(m, b, a, plan) {
  if (m.name === 'CACHE' || m.name === 'LOADED')
    return [
      'Air freight',
      a.claimed
        ? 'This pass collects 24 coins and draws 1.'
        : 'Sweep through this crate after clearing a fire on the same pass. Earn 24 coins and draw 1.',
      'Optional',
    ]
  const v = m.v
  if (!v || !['slither', 'siphon', 'haunt', 'gust', 'outage', 'brood', 'roar'].includes(v.type)) return
  const event = plan.events.find((x) => x.slot === b.intents.indexOf(v))
  const title = {
    slither: 'Serpent head',
    siphon: 'Furnace intake',
    haunt: 'Ghost light',
    gust: 'Wind corridor',
    outage: 'Blackout',
    brood: 'Swarm hive',
    roar: 'Caldera strike',
  }[v.type]
  const detail = {
    slither: 'Moves to the arrow and gains 2.',
    siphon: 'The core absorbs up to 2 from this neighbor, leaving at least 1, then gains 1 more.',
    haunt: 'If this wisp goes out, the live beacon rekindles it at 3.',
    gust: 'The wind source gives downwind fires +3.',
    outage: 'Lose 1 energy at the next refill.',
    brood: 'The hive ignites each marked tile at 2.',
    roar: 'A live source deals 4 damage before replay.',
  }[v.type]
  const after = event
    ? v.type === 'outage'
      ? 'Next hand −1 energy.'
      : v.type === 'roar'
        ? event.harm + ' health lost.'
        : 'Target ' + event.from + ' → ' + event.to + '.'
    : 'No trigger right now.'
  return [
    title,
    detail + ' ' + after + ' Freeze or clear the source to stop it.',
    preview ? 'If played' : 'Fire turn',
  ]
}
function fieldActions(action, i) {
  if (action === 'job' && s.screen === 'battle' && s.b.job) {
    const j = s.b.job
    modal = 'job'
    $('modal').innerHTML = wrap(
      `<strong>Optional contract · ${crew[3][0]}</strong><h1>Beat the ferry</h1>
  <div class="row jobFace">${officer(3)}<p>“I’ve got one crate left and a ferry to catch. Think you’re quicker?”</p></div>
  ${gearRow(j.gear)}<p>Spend <b>${j.cost} energy now</b>. Win by the end of turn ${j.due} and install this part for the rest of the run. Miss the deadline and you only lose that energy.</p>
  <div class="row">${btn('Take haul · ' + j.cost + ' energy', 'haul', 'orange', !canHaul(s))}${btn('Back to flight', 'close')}</div>`,
      720,
    )
    return true
  }
  if (action === 'haul' && modal === 'job' && canHaul(s)) {
    haul(s)
    hide()
    resetSelection()
    render()
    toast('Cargo aboard · Win by turn ' + s.b.job.due)
    return true
  }
  return false
}
// Show exactly what enters the deck. Trades replace the selected slot, and
// night crossings include a separate load even if a risky card adds its own.
function signalCards(q) {
  const list = q.card ? [q.card] : []
  if (q.card && q.kind !== 'trade' && risk(q.card)) list.push('ballast')
  if (['night', 'passengers', 'post'].includes(q.kind)) list.push('ballast')
  if (q.kind === 'satchel') list.push('ballast', 'ballast')
  return list
}
function inspectableCard(c) {
  return card(c, '', 'inspectCard').replace(
    'tabindex="-1"',
    'tabindex="0" aria-label="Inspect ' + info(c).name + '"',
  )
}
function signalPanel() {
  const q = terms(s),
    [name, role] = crew[q.person],
    cards = signalCards(q),
    unique = [...new Set(cards)]
  const payment = [q.hp && '−' + q.hp + ' ♥', q.coins && '◉ ' + q.coins].filter(Boolean).join('  /  ')
  const follow = [
    'Next call at stop 9 · left route',
    'Next call at stop 17 · center route',
    'Complete this story',
  ]
  const first = q.card && info(q.card).name + (q.card.endsWith('+') ? '+' : '')
  const other = q.card && !['night', 'trade', 'tow'].includes(q.kind)
  const choice = q.select
    ? q.kind === 'trade'
      ? 'Choose card to trade'
      : 'Choose card'
    : other
      ? 'Take ' + first
      : 'Take offer'
  const note =
    q.kind === 'tow' ? 'Install ' + RELICS[s.gift][0] + '. ' + RELICS[s.gift][1] : other ? '' : q.text
  const spread = unique
    .map((c) => {
      const count = cards.filter((x) => x === c).length
      return (
        '<div class="offerMount"><small>' +
        (q.kind === 'trade' ? 'Receive' : c === 'ballast' ? 'Added weight' : 'Add to deck') +
        (count > 1 ? ' ×' + count : '') +
        '</small>' +
        inspectableCard(c) +
        '</div>'
      )
    })
    .join('')
  return wrap(
    `<div class="signalBody ${spread ? 'withOffer' : ''} ${unique.length === 2 ? 'doubleOffer' : ''}">${q.plate == null ? officer(q.person) : '<div class="postcard">' + art(144 + q.plate) + officer(q.person) + '</div>'}
 <div class="decision"><strong>${name} · ${role}${q.chapter == null ? '' : ' · Part ' + (q.chapter + 1) + ' of 3'}</strong><h1>${q.name}</h1>
 <p class="speech">“${q.line}”</p>
 ${note ? '<p class="mint">' + note + '</p>' : ''}
 ${['passengers', 'rest'].includes(q.kind) ? '<p class="small">Current health · ' + s.hp + ' / 24</p>' : ''}
 ${q.chapter == null ? '' : '<p class="follow">✓ &nbsp; ' + follow[q.chapter] + ' if accepted</p>'}
  <div class="stack">${btn(choice + (payment ? ' · ' + payment : ''), q.select ? 'riskMenu' : 'risk', 'orange', !q.possible)}
 ${btn('Pass · heal 1', 'safe')}</div></div>${spread ? '<div class="offers">' + spread + '</div>' : ''}</div>`,
    unique.length === 2 ? 1400 : spread ? 1230 : 1070,
  )
}
function reportCargo(b) {
  const text = [
    b.purse && 'Race won · +95 coins',
    b.claimed && 'Cache collected · +24 coins',
    b.job?.taken &&
      (b.turn <= b.job.due ? 'Haul delivered · ' + RELICS[b.job.gear][0] : 'Haul missed · No part'),
    s.stage === 15 && 'Crossing to Ashfall Strait · Up to ' + 6 + ' ♥ restored',
  ].filter(Boolean)
  return text.length ? '<p class="mint">' + text.join(' / ') + '</p>' : ''
}
function landfall(base) {
  const boss = s.route[border[regionFor(base)]][1].name
  const lead = [0, 4, 5][regionFor(base)]
  return `<div class="panel left landfall"><strong>${base === 16 ? 'Final approach' : 'Region boss'}</strong>
 ${omen(boss)}<p>${briefing[boss] || warnings[boss]}</p>
 <p class="small">${base === 16 ? 'The live source also strikes for 4 ♥ each turn.' : base ? 'Win to recover up to ' + 6 + ' health.' : 'Win to fit a second module and recover up to 4 health.'} Surge starts on turn 3.</p>
 <hr><div class="row jobFace">${officer(lead)}<b>${crew[lead][0]}</b></div>
 <p class="radioLine">“${['Cross that first ridge and I’ll meet you by the far dock.', 'I saved you a socket wrench. Bring the wings back in one piece.', 'Light’s on. Make for the basalt stacks and follow the red beam.'][regionFor(base)]}”</p>
 ${btn('Flight log', 'log')}</div>`
}
