// Work from the public hand and the resolver's trace. Don't inspect future cards.
const reserve = (b) => b.banked + b.future
function bonusHit(b, c) {
  if (!canSweep(c)) return 0
  return sweepBonus(s, c, reserve(b))
}
function readable(c, desc) {
  const id = key(c),
    u = +c.endsWith('+')
  return (
    {
      low: 'Sweep ' + (1 + u) + '. Each fire put out adds 1 to this pass.',
      spot: 'Reduce one fire by ' + (2 + 2 * u) + '.',
      bank: 'Draw ' + (1 + u) + '. Keep this hand next turn. Burn.',
      draft: 'Draw ' + (1 + u) + ', or ' + (2 + u) + ' on play 3 or later. Burn.',
      turbo: 'Add to every sweep this mission. +' + (1 + u) + '. Burn.',
      carve: 'Sweep ' + (1 + u) + '. Each clear adds 2 this pass. Burn.',
      buoy: 'Store +' + (1 + u) + ' per fire for your next sweep. Skips lakes. Burn.',
      eddy: 'Hit ' + (3 + 3 * u) + '. Add excess to next sweep.',
      stones: 'Sweep ' + (1 + u) + '. Each empty tile adds 1 this pass.',
    }[id] || desc.replace(/^Power · /, 'Ongoing · ').replaceAll('replay power', 'replay hit')
  )
}
function explainCard(c, hand) {
  const d = info(c),
    id = key(c),
    up = c.endsWith('+'),
    b = s.b
  const raw = up ? d.plus : d.text
  const description = hand ? handDescription(c, raw) : readable(c, raw)
  const aim =
    d.aim === 'tile'
      ? id === 'cross'
        ? 'Choose a tile'
        : 'Choose a fire'
      : d.aim === 'line'
        ? 'Choose an edge arrow'
        : 'No aim needed'
  const hint = []
  const add = (term, line) => hint.push('<p><b>' + term + '</b> ' + line + '</p>')
  if (hand && cost(s, c) < d.cost)
    add(
      '<span class="feeText">' + showGear('atlas') + ' · ' + d.cost + ' → ' + cost(s, c) + '</span>',
      'First 2-cost card this turn saves 1 energy. Only one gets the discount.',
    )
  if (hand && attackCount(s, c) > 1) {
    const sources = [
      b.echo && 'Echo',
      has(s, 'lamp') && !b.lampUsed && showGear('lamp'),
      d.aim === 'tile' && id !== 'cross' && b.sonar && has(s, 'sonar') && showGear('sonar'),
    ].filter(Boolean)
    add(sources.join(' + '), 'Attack ×' + attackCount(s, c) + ' for one payment.')
  }
  if (
    s.gear?.includes('piston') &&
    d.aim === 'tile' &&
    !['cross', 'flare', 'lure', 'sleet', 'raft'].includes(id)
  )
    add(
      'Bypass Valve',
      'Excess damage hits another fire for up to 6. First overflow each turn restores 1 energy.',
    )
  if (d.aim === 'tile' && id !== 'cross' && /Hit|Reduce/i.test(raw))
    add('Hit', 'Subtract this much from the fire’s number. At zero it goes out.')
  if (hand && reason(s, c)) add('Unavailable', reason(s, c) + '.')
  if (canSweep(c)) {
    const boost = hand && bonusHit(b, c)
    if (boost) {
      const mult = id === 'sluiceway' ? 2 + Number(up) : 1
      const from = [
        b.banked && 'Pump +' + b.banked * mult,
        b.future && 'Stored +' + b.future * mult,
        b.boost && 'All sweeps +' + b.boost,
        b.first && has(s, 'tank') && showGear('tank') + ' +1',
      ].filter(Boolean)
      add('Included', from.join(' · ') + '.')
    }
    add(
      'Sweep',
      'Fly down a row or column. Power is how much you subtract from each fire. At zero, it goes out. Each clear usually adds 1 power for the rest of the pass.',
    )
    if (id !== 'cross') add('Lake', 'Cross water before the target for +2 on this pass.')
  }
  if (/next sweep|future sweep|stored power|all later sweep|each scoop/i.test(raw) || id === 'buoy')
    add('Stored power', 'Adds to the starting hit of your next sweep. A single drop won’t spend it.')
  if (/inverter|pulse/i.test(raw))
    add('Inverter pulse', 'Swift triggers on card 3 and 6 each turn, including free plays.')
  if (/replay|record|saved line|axis|prior line/i.test(raw))
    add(
      'Replay',
      'Specter flies its last recorded line after fire damage. Switch row to column or back to change axis.',
    )
  if (/triple|double clear|double this/.test(raw))
    add('Chain', 'Put out two fires with one card for a double or three for a triple.')
  if (/freeze|frozen/i.test(raw))
    add(
      'Freeze',
      'Stops that fire’s action, including damage and spread. Frozen fires still contribute smoke.',
    )
  if (/repeat|echo/i.test(raw)) add('Repeat', 'Attack again on the same route without paying again.')
  if (/Power ·/.test(raw)) add('Ongoing', 'Stays in effect for this mission, even after the card burns.')
  if (risk(c)) add('Ballast', 'Taking this card adds dead weight to your deck. A market can remove it.')
  if (d.burn || /burn/i.test(raw))
    add(
      'Burn',
      'Leaves your deck for this mission only.' +
        (hand ? ' Already burned this mission: ' + b.burn.length + '.' : ''),
    )
  if (id === 'beacon')
    add(
      'Beacon',
      'Each pair of cards burned this mission adds 1 to every hit. Count an odd card as a pair. Beacon burns after it hits.',
    )
  if (id === 'bank') add('Keep', 'You still draw next turn, up to the nine-card limit.')
  if (id === 'lure') add('Grow', 'Adds to the fire you select. Your next sweep hits harder.')
  if (!hint.length) add('Cost', 'Pay the corner number in energy when you commit. Previewing is free.')
  const costText = hand ? cost(s, c) : d.cost
  return (
    '<small>' +
    aim +
    ' · ' +
    costText +
    ' energy</small><h3>' +
    d.name +
    (up ? '+' : '') +
    '</h3><div>' +
    description +
    '</div>' +
    hint.join('')
  )
}
let glossaryTimer
function dismissWord() {
  clearTimeout(glossaryTimer)
  $('word').hidden = true
}
function explainWord(node) {
  if (!node.isConnected || busy || film || railPinned) return
  const box = $('word'),
    hand = node.closest('#hand'),
    c = node.dataset.code
  let text
  if (node.dataset.scout) {
    const q = structuredClone(s)
    enter(q, Number(node.dataset.scout))
    if (q.screen !== 'battle') return
    const b = q.b
    text =
      '<small>Starting layout</small><h3>' +
      esc(b.name) +
      '</h3>' +
      scoutingChart(b) +
      '<p>Numbers show fire strength. ' +
      (b.lakes.length ? 'Blue +2 tiles are lakes. ' : '') +
      (b.intents.some((v) => v.type === 'strike')
        ? 'Freeze either end of a blue link to prevent 3 damage.'
        : '') +
      '</p>'
  } else if (c) text = explainCard(c, !!hand)
  else {
    const [name, desc] = node.dataset.word.split('|')
    text = '<h3>' + name + '</h3><div>' + desc + '</div>'
  }
  clearTip()
  box.innerHTML = text
  box.hidden = false
  const r = bounds(node),
    w = box.offsetWidth,
    h = box.offsetHeight
  const x =
    hand || node.closest('.draft')
      ? r.x < 800
        ? 1294
        : 14
      : r.x + w + 16 + r.w / 2 < 1600
        ? r.x + r.w / 2 + 8
        : r.x - r.w / 2 - 8 - w
  box.style.left = Math.max(10, Math.min(1590 - w, x)) + 'px'
  box.style.top =
    Math.max(hand ? 78 : 12, Math.min(884 - h, Math.max(14, hand ? 591 - h : r.y - h / 2))) + 'px'
}
document.addEventListener('pointerover', (e) => {
  const node = e.target.closest('[data-code],[data-word],[data-scout]')
  if (node && e.relatedTarget instanceof Node && node.contains(e.relatedTarget)) return
  dismissWord()
  if (node && e.pointerType !== 'touch') glossaryTimer = setTimeout(() => explainWord(node), 170)
})
document.addEventListener('focusin', (e) => {
  const node = e.target.closest('[data-code],[data-word],[data-scout]')
  if (node && node.matches(':focus-visible')) explainWord(node)
})
document.addEventListener('focusout', dismissWord)
document.addEventListener('pointerdown', dismissWord, true)
document.addEventListener('keydown', dismissWord, true)
window.addEventListener('blur', dismissWord)
function readableFlight(b, f) {
  return (
    '<button class="panel cockpit powerPanel" data-a="fleet" aria-label="Aircraft and equipment">' +
    planePanel(s, f) +
    '<div id="bonuses"></div></button>'
  )
}
function activeState(b) {
  const next = reserve(b),
    stack = []
  if (next)
    stack.push(
      'Next sweep +' + next + (b.banked && has(s, 'pressure') ? ' · ' + b.banked + ' expires' : ''),
    )
  if (b.chill && !b.chilled) stack.push('Meltwater ready')
  if (b.boost) stack.push('All sweeps +' + b.boost)

  if (b.next) stack.push('Next turn +' + b.next + ' energy')
  if (b.keep) stack.push('Keeping hand')
  if (b.bonusDraw) stack.push('Next draw +' + b.bonusDraw)
  if (b.auto) stack.push('Auto hit ' + b.auto)
  return stack.map((label) => '<span>' + label + '</span>').join('')
}
function playAdvice(c, b) {
  const why = reason(s, c)
  if (why) return why
  if (info(c).aim === 'line')
    return canSweep(c)
      ? 'Click an edge arrow to lock a path. Then compare both directions.'
      : 'Choose a mint arrow to set your direction. This line cannot scoop.'
  return key(c) === 'cross' ? 'Pick the crossing tile.' : 'Pick a fire to see the result before you play.'
}
function cleanPreview(c, b, p) {
  const q = p.s.b,
    lines = p.passes,
    won = p.s.screen !== 'battle',
    line = info(c).aim === 'line'
  const rows = []
  const label = (txt, kind = '') => rows.push('<div class="stepLine ' + kind + '">' + txt + '</div>')
  if (won) label('Mission won', 'mint')
  if (lines.length > 1)
    label(lines.length + ' passes' + (b.echo && q.echo !== b.echo ? ' · repeat used' : ''), 'gold')
  else if (b.echo && q.echo < b.echo) label('Repeat used', 'gold')
  if (!won && b.mission === 'watch' && p.forecast.breach)
    label(tally(p.forecast.linkCount, 'link') + ' still active at turn end', 'coral')
  if (line && flightPath(b, target, c).length < 5) label('Stops at ridge')
  if (key(c) === 'dump') {
    const lost = p.entries
      .filter((e) => e.text?.startsWith('Discard '))
      .reduce((n, e) => n + Number(e.text.split(' ')[1]), 0)
    if (lost) label('Discard ' + tally(lost, 'other card'), 'coral')
  }
  if (q.keep && !b.keep) label('Keep hand next turn', 'mint')
  if (p.points) label('−' + p.points + ' intensity · ' + tally(p.chain, 'clear'))
  if (lines.length) {
    const first = lines[0],
      extra = bonusHit(b, c)
    label('Power ' + first.start + (extra ? ' · includes +' + extra : ''), 'mint')
  }
  for (const e of p.events) {
    if (e.kind === 'miss' && p.events.some((x) => x.i === e.i && x.kind === 'save')) continue
    label(
      (lines.length > 1 && e.pass ? 'Pass ' + e.pass + ' · ' : '') + eventText(e),
      e.kind === 'spill' || e.kind === 'miss' ? 'coral' : '',
    )
  }
  if (!won) {
    const rewards = []
    if (q.echo > b.echo) rewards.push('Attack ×' + (q.echo + 1))
    if (reserve(q) > 0 && (reserve(q) !== reserve(b) || canSweep(c))) rewards.push('Sweep +' + reserve(q))
    if (rewards.length) label('Next · ' + rewards.join(' / '), 'gold')
  }
  if (!won && q.boost > b.boost) label('All sweeps +' + q.boost + ' this mission', 'gold')
  if (!won && q.next > b.next && c !== 'berth+') label('Next turn +' + q.next + ' energy', 'mint')
  if (c === 'berth+') label('Next energy depends on draws')
  if (!won && s.airframe === 'specter' && q.recorded) label(ghostSummary(q, p.forecast))
  const n = p.entries.reduce((n, e) => n + (e.count || 0), 0)
  const short = rows.slice(0, 5)
  if (rows.length > 5) short.push('<small>Full sequence in PLAN ↑</small>')
  let html = short.join('')
  const copied = q.hand.length - b.hand.length + 1 - n
  html +=
    '<div class="stepLine costLine">' +
    q.energy +
    ' energy left' +
    (n ? ' · Draw ' + n : '') +
    (copied > 0 ? ' · Add ' + copied : '') +
    (s.hp !== p.s.hp ? ' · ' + p.s.hp + ' ♥' : '') +
    '</div>'
  if (line) {
    const rev = target + (target % 10 >= 5 ? -5 : 5),
      ok = aims(s, c).includes(rev)
    html += btn(ok ? '⇄ Reverse' : 'Reverse blocked', 'reverse', '', !ok)
  }
  return (
    html +
    btn(info(c).aim === 'self' ? 'Play card' : line ? 'Fly pass' : 'Drop here', 'play', 'primary good')
  )
}
// Scout only the opening terrain and fire placement; never expose the deal.
function scoutingChart(b) {
  const pos = (i) => {
    const [x, y] = xy(i)
    return [130 + (x - 808) * 0.255, 90 + (y - 349) * 0.365]
  }
  const cells = [],
    marks = [],
    paths = []
  for (const i of ids) {
    const [x, y] = pos(i),
      lake = b.lakes.includes(i),
      burn = b.fire[i],
      peak = b.peaks.includes(i),
      camp = b.camps.includes(i)
    if (b.sea.includes(i)) continue
    cells.push(
      `<path d="M${x},${y - 17}l24 17-24 17-24-17Z" fill="${peak ? '#8f957f' : lake ? '#2498bd' : burn ? '#b74320' : '#21534a'}"/>`,
    )
    const t = burn || (lake ? '+2' : peak ? '▲' : camp ? 'SOS' : '')
    if (t)
      marks.push(
        `<text x="${x}" y="${y + 6}" text-anchor="middle" fill="#fff6ca" stroke="#142c2a" stroke-width="3" paint-order="stroke">${t}</text>`,
      )
  }
  for (const v of b.intents.filter((v) => v.type === 'strike')) {
    const [x, y] = pos(v.i),
      [a, z] = pos(v.link)
    paths.push(`<path d="M${x},${y}L${a},${z}" stroke="#7af1ff" stroke-width="5"/>`)
  }
  return (
    '<svg viewBox="0 0 260 180" style="font:20px Cond;width:100%">' +
    cells.join('') +
    paths.join('') +
    marks.join('') +
    '</svg>'
  )
}

// Inspecting a gift does not choose it, including on touch screens.
document.addEventListener('click', (e) => {
  const n = e.target.closest('.inspectCard')
  if (n) explainWord(n)
})

// In-hand numbers describe the first hit before terrain, target, or later
// triggers. Never inspect a draw or imply the next pass has identical power.
function handDescription(c, raw) {
  const id = key(c),
    b = s.b,
    u = Number(c.endsWith('+'))
  const lit = (n) => '<mark class="liveFigure">' + n + '</mark>'
  let txt = readable(c, liveText(c, raw))
  if (id === 'draft') txt = liveText(c, raw)
  if (id === 'bleed') txt = 'Draw ' + (1 + u + reserve(b)) + '. Uses all stored power. Burn.'
  if (id === 'carousel')
    txt =
      'Discard the rest. Draw ' + (b.hand.length + 2 * u) + ' (hand size' + (u ? ' + 2' : '') + '). Burn.'
  if (id === 'dump')
    txt =
      'Hit for ' + (b.hand.length - 1) * (2 + u) + '. Uses ' + (2 + u) + ' per other card. Discard them.'
  if (id === 'fork' && !(b.plays % 2))
    txt = 'Hit two hottest for ' + (2 + u) + ', ' + lit('twice') + ' on this play.'
  if (id === 'prism' && b.scoops)
    txt = 'Repeat next attack. Draw ' + lit(2) + (u ? ' and gain 1 energy' : '') + '. Burn.'
  if (id === 'airmail' && b.hand.some((k) => key(k) === 'ballast'))
    txt = 'Hit ' + (6 + 3 * u) + '. Hit all others for ' + lit(2 + u) + '.'
  if (id === 'divide' && b.energy >= 5) txt = 'Sweep ' + (3 + u) + '. Hit neighbors for ' + lit(2 + u) + '.'

  if (id === 'summit' && !b.energy) txt = 'Spend all energy. Hit ' + (4 + 2 * u) + ' per energy.'
  if (canSweep(c)) {
    const add = bonusHit(b, c)
    const boosted = {
      junction: b.lastCard && info(b.lastCard).burn,
      sluice: b.energy >= 4,
      tug: s.deck.some((k) => key(k) === 'ballast'),
      rush: b.scoops,
      glide: b.kills,
      viaduct: b.freePlays,
    }[id]
    if (add || boosted) {
      if (id === 'cross') txt = 'Sweep ' + (1 + u) + ' across, then down. From the left.'
      if (id === 'loop') txt = 'Sweep ' + (1 + u) + ', then fly back.'
      if (id === 'vortex') txt = 'Sweep ' + (1 + u) + ' then reverse. Freeze survivors 1 turn.'
      if (id === 'sluice' && !boosted) txt = 'Sweep ' + (2 + u) + '. Stronger at 4+ energy.'
      if (id === 'sluiceway') txt = 'Sweep ' + (1 + u) + '. Includes stored power ×' + (2 + u) + '.'
      txt = txt.replace(
        /(sweep (?:for )?|hit first fire for )(\d+)/i,
        (_, prefix, n) => prefix + lit(+n + add),
      )
    }
    if (id === 'wing' && (b.plays + 1) % 3 === 0) txt = txt.replace('twice!', lit('twice') + '!')
    if (id === 'pylon' && [2, 5].includes(b.plays))
      txt = txt.replace(/Draw (\d+)/, (_, n) => 'Draw ' + lit(n))
  } else {
    const changes = {
      beacon: b.burn.length,
      boiler: b.burns,
      formation: b.plays,
      manifest: b.hand.some((k) => info(k).cost >= 2),
      stormgate: b.carry,
      outrider: b.plays,
      deluge: b.energy >= 6,
      breach: b.heavy,
      draft: b.plays >= 2,
      capacitor: b.burn.length >= 2,
      bleed: reserve(b),
      carousel: true,
      dump: b.hand.length > 1,
      summit: b.energy,
    }
    if (changes[id]) {
      const rx = id === 'formation' ? /(× )(\d+)/ : id === 'summit' ? /(Hit )(\d+)/ : /(^\D*?)(\d+)/
      txt = txt.replace(rx, (_, prefix, n) => prefix + lit(n))
    }
  }
  return txt
}

// Some drop values only become knowable after aim, e.g. ice and adjacency.
// Read the resolver's first hit, before clamping to the remaining fire.
function showAimedHit(c, out) {
  document.querySelectorAll('#hand .aimHit').forEach((el) => el.remove())
  if (
    !out ||
    info(c).aim !== 'tile' ||
    (!['beam', 'hydrant'].includes(key(c)) && !out.entries.some((e) => e.source === 'pickaxe'))
  )
    return
  const hit = out.log.find((h) => h.i === target && h.p)
  if (!hit) return
  const n = handCards()[selected]?.querySelector('.art')
  const count = attackCount(s, c)
  if (n)
    n.insertAdjacentHTML(
      'beforeend',
      '<span class="aimHit">Hit ' + hit.p + (count > 1 ? ' ×' + count : '') + '</span>',
    )
}
