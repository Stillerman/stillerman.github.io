// Hit areas come from the actual drawing pass. Priority follows visual stacking.
// Nobody has to click or change a target to read the board.
const markers = []
let tipPointer = null,
  hoverKey = '',
  hoverTime = 0,
  tipData = null
function clearTip() {
  tipPointer = null
  hideTip()
}
function hideTip() {
  $('tip').hidden = true
  hoverKey = ''
}
function invalidateTips() {
  tipData = null
  hideTip()
}
function overTip(e) {
  if ($('tip').hidden) return false
  const r = $('tip').getBoundingClientRect()
  return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
}
document.addEventListener('pointermove', (e) => {
  if (busy || modal || s.screen !== 'battle' || e.pointerType === 'touch' || e.target !== $('ui'))
    return clearTip()
  const r = $('stage').getBoundingClientRect()
  tipPointer = [((e.clientX - r.left) * 1600) / r.width, ((e.clientY - r.top) * 900) / r.height]
})
document.addEventListener('pointerleave', clearTip)
window.addEventListener('blur', clearTip)
window.addEventListener('resize', clearTip)
function marker(i, name, x, y, w, h, v) {
  markers.push({ i, name, x, y, w, h, v })
}
function findHit(x, y, b, after) {
  for (let j = markers.length - 1; j >= 0; j--) {
    const m = markers[j]
    if (Math.abs(m.x - x) <= m.w / 2 + 2 && Math.abs(m.y - y) <= m.h / 2 + 2) return m
  }
  function segment(i, j) {
    const [a, c] = xy(i),
      [u, v] = xy(j),
      dx = u - a,
      dy = v - c
    const p = Math.max(0, Math.min(1, ((x - a) * dx + (y - c) * dy) / (dx * dx + dy * dy)))
    return Math.hypot(x - a - p * dx, y - c - p * dy) < 12
  }
  for (const v of b.intents) {
    if (!active(after, v)) continue
    if (v.type === 'spread' && segment(v.i, v.j)) return { i: v.i, name: 'spread', v }
    if (v.type === 'strike' && segment(v.i, v.link)) return { i: v.i, name: 'link', v }
  }
  for (let i of ids) {
    const [u, v] = xy(i)
    if (Math.abs(x - u) / W + Math.abs(y - v) / H <= 1) return { i, name: 'tile' }
  }
}
// Forecast a private copy once per preview. This includes automatic drops,
// shield allocation and full-board victories, just like the end-turn sequence.
function projected() {
  if (!tipData) {
    const q = structuredClone(preview?.s || s),
      events = []
    if (q.screen === 'battle') resolve(q, events)
    tipData = { events, fire: q.b.fire, win: q.screen !== 'battle' }
  }
  return tipData
}
function explain(m, b, a) {
  const { i, name } = m,
    n = a.fire[i],
    old = b.fire[i],
    ice = a.ice[i]
  const plan = projected()
  const field = frontTip(m, b, a, plan)
  if (field) return field
  const v = m.v || b.intents.find((x) => x.i === i && !['feed', 'front'].includes(x.type))
  const links = b.intents.filter((x) => x.type === 'strike' && (x.i === i || x.link === i) && active(a, x))
  const event = v && plan.events.find((e) => e.slot === b.intents.indexOf(v))
  const pre = !!preview,
    timing = pre ? 'Pass preview' : 'Fire turn'
  const text = (title, detail, mode = timing) => [title, detail, mode]
  const suppressed = plan.win
    ? 'This pass wins before fires act.'
    : 'Automatic drops stop this action before it lands.'
  if (name.startsWith('↻')) {
    const list = (preview?.forecast || liveForecast)?.replay?.filter((h) => h.i === i)
    if (!list?.length) return
    return text(
      'Specter replay',
      'After weather and damage, this tile goes from ' +
        list[0].from +
        ' to ' +
        (list.at(-1).to || 'out') +
        '. No extra energy or scoop.',
      'Flight computer',
    )
  }
  if (name === 'port')
    return text(
      flightPath(b, i, b.hand[selected]).length < 5 ? 'Flight · stops at ridge' : 'Flight direction',
      !aims(s, b.hand[selected]).includes(i + (i % 10 >= 5 ? -5 : 5))
        ? 'The reverse path is blocked. Try another approach.'
        : aimLocked && target === i
          ? 'Locked. Use Reverse to compare, or Fly pass to commit.'
          : 'Enter from this side. Click once to lock the preview, then Reverse to compare.',
      'Flight path',
    )
  if (links.length && !['link', 'OFF', 'OIL'].includes(name) && (links.length > 1 || v?.type !== 'strike'))
    return text(
      links.length === 1 ? 'Linked fire' : 'Junction · ' + links.length + ' links',
      'This fire connects ' +
        tally(links.length, 'attack') +
        ' worth 3 health each at turn end, before shields. Clear or freeze it to break ' +
        (links.length === 1 ? 'the link.' : 'all of them.') +
        (v?.type === 'grow' ? ' It also grows by ' + v.n + '.' : ''),
    )
  if (b.peaks.includes(i))
    return text(
      'Mountain ridge',
      'Enter from the other side or drop directly. High Pass, Needle and Light Bridge cross peaks.',
      'Terrain',
    )
  if (b.sea.includes(i))
    return text(
      'Open sea',
      'Flights pass through. Only marked lakes and rivers supply water. Fires cannot spread here.',
      'Terrain',
    )
  const ember = b.intents.find((x) => x.type === 'ember' && x.j === i)
  if (ember && (!n || name.startsWith('EMBER')))
    return text(
      'Flying embers +' + ember.n,
      plan.win
        ? suppressed
        : b.secondFront
          ? 'Lands at turn end even if this wave is clear. Save a card for the second front.'
          : 'Adds ' + ember.n + ' fire here at turn end. No immediate damage. Win first to escape.',
    )
  if (name === 'CORE') {
    const n = b.intents.filter(
      (x) => x.i === i && x.type === 'feed' && plan.events.some((e) => e.slot === b.intents.indexOf(x)),
    ).length
    return text(
      'Feeding core',
      n
        ? 'Will give +2 each to ' +
            n +
            ' adjacent fire' +
            (n === 1 ? '' : 's') +
            '. Freeze or clear this core to stop all feeds.'
        : 'No feeds will land this turn.',
    )
  }
  if (name === 'OIL') {
    const spill = preview?.events.some((x) => x.kind === 'spill' && x.source === i)
    return text(
      'Oil fire',
      spill
        ? 'This play spills a level-' + fireSpill(s) + ' fire. Clear or freeze the oil to prevent it.'
        : !n || ice
          ? 'No spill while this fire is out or frozen.'
          : 'A partial hit spills a level-' +
            fireSpill(s) +
            ' fire. Clear or freeze the oil in the same play to prevent it.',
      pre ? timing : 'On hit',
    )
  }
  if (name.startsWith('SPILL ') || (!old && n))
    return text(
      'Oil spill',
      'This play starts a level-' + fireSpill(s) + ' fire here. No extra attack this turn.',
    )
  if (name === 'OUT' || (old && !n))
    return text('Extinguished', 'This pass clears the fire and cancels its action.', 'Pass preview')
  if (name.startsWith('→'))
    return text(
      'Intensity left',
      old +
        ' → ' +
        n +
        ' after this play. ' +
        (ice
          ? 'Frozen for ' + ice + ' turn' + (ice === 1 ? '' : 's') + '.'
          : event?.amount
            ? 'It still threatens ' + event.amount + ' ♥.'
            : 'It is still burning.'),
    )
  if (name === 'OFF' || (name === 'tile' && v?.type === 'strike' && !ice && !active(a, v))) {
    return text(
      'OFF · Link broken',
      'The other end is ' +
        (a.ice[v.link] ? 'frozen' : 'out') +
        '. This link won’t deal its 3 ♥ this turn.',
    )
  }
  if (name.startsWith('ϟ') || (!n && b.intents.some((x) => x.j === i && x.type === 'bolt'))) {
    const bolt = b.intents.find((x) => x.j === i && x.type === 'bolt')
    return text(
      'Lightning +' + bolt.n,
      plan.win
        ? suppressed
        : 'At turn end, lightning ' +
            (n ? 'adds ' + bolt.n + ' intensity here' : 'starts a level-' + bolt.n + ' fire here') +
            '. No direct health loss.',
    )
  }
  if (b.water.includes(i)) {
    const river = b.spring === i,
      full = b.lakes.includes(i)
    return text(
      river ? 'River' : 'Lake',
      !full && a.lakes.includes(i)
        ? 'Standpipe refills this water for the next pass.'
        : !full
          ? river
            ? 'Already used. Refills at the start of next turn.'
            : 'Already used. Standpipe can refill this lake.'
          : !a.lakes.includes(i)
            ? 'This pass scoops here. +2 power applies from here onward.'
            : 'Aim from an edge arrow. Cross here first to remove 2 more from each fire ahead. ' +
              (river ? 'Refills each turn.' : 'One scoop only.'),
      pre ? timing : 'Terrain',
    )
  }
  if (b.camps.includes(i)) {
    const attempt = preview?.events.findLast((e) => e.i === i && ['save', 'miss'].includes(e.kind))
    return text(
      attempt?.kind === 'save' ? 'Crew aboard' : 'Rescue · 3+ power',
      attempt?.kind === 'save'
        ? 'Pickup at power ' +
            attempt.power +
            '. ' +
            (preview.s.b.rescued === 2
              ? 'Both crews safe. Mission won.'
              : 'Draw 2 and repeat the next attack.')
        : attempt?.blocked
          ? 'A fire survived earlier on this line. Clear the approach first.'
          : attempt
            ? 'Only ' + attempt.power + ' power on arrival. Reach 3 to rescue the crew.'
            : 'Put out each fire earlier on this pass. Arrive with at least 3 power to pick up the crew.',
      pre ? timing : 'Objective',
    )
  }
  if (b.tower === i)
    return text(
      b.intact ? 'Tower online' : 'Tower offline',
      b.intact
        ? 'Draw 1 extra card each turn. A live link hitting the tower disables this bonus.'
        : 'The extra draw is lost. Survive through wave ' + b.waves + ' to win.',
      'Tower watch',
    )
  if (b.rail === i)
    return text(
      'Supply truck',
      !b.freight
        ? 'Supply already collected.'
        : !a.freight
          ? 'This pass earns 1 energy and draws 1 card.'
          : 'Clear a fire before crossing the truck on a sweep. Gain 1 energy and draw 1 card once.',
      pre ? timing : 'Terrain',
    )
  if (v?.type === 'feed' || v?.type === 'front')
    return text(
      v.type === 'feed' ? 'Crown Fire' : 'Rotating front',
      !event
        ? suppressed
        : 'Adds ' +
            v.n +
            ' intensity here at turn end. ' +
            (v.type === 'feed'
              ? v.i === 12
                ? 'Clear or freeze the center to stop it.'
                : 'Clear or freeze the core ' + (v.i === 6 ? 'on the left.' : 'on the right.')
              : 'Clear or freeze this fire to stop it.'),
    )
  if (ice)
    return text(
      'Frozen · ' + ice + ' turn' + (ice === 1 ? '' : 's'),
      'This fire skips ' +
        (ice === 1 ? 'its action this turn.' : 'its next ' + ice + ' actions, starting this turn.'),
    )
  if (v?.type === 'strike' && active(a, v)) {
    return text(
      'Arc link · 3 ♥',
      !event
        ? suppressed
        : 'At turn end, ' +
            (event.blocked ? 'Shield blocks ' + event.blocked + ' of 3 damage.' : 'lose 3 health.') +
            ' Clear or freeze either end.',
    )
  }
  if (!n) {
    const spread = b.intents.find((x) => x.j === i && x.type === 'spread' && active(a, x))
    return spread
      ? text(
          'Spread target',
          plan.events.some((e) => e.slot === b.intents.indexOf(spread))
            ? 'A level-' +
                spread.n +
                ' fire starts here at turn end. Clear or freeze the source to stop it.'
            : suppressed,
        )
      : null
  }
  const strength = old === n ? 'Intensity ' + n : old + ' → ' + n
  if (!event && v) return text(strength, suppressed)
  if (v?.type === 'attack')
    return text(
      'Attack · ' + damage(n) + ' ♥',
      strength +
        '. ' +
        (event.blocked
          ? 'Shield blocks ' + event.blocked + '. Lose ' + event.harm + ' health at turn end.'
          : 'Lose ' + event.amount + ' health at turn end. Weaken, clear or freeze to reduce damage.'),
    )
  if (v?.type === 'grow')
    return text(
      'Growth +' + v.n,
      'Intensity ' +
        event.from +
        ' → ' +
        event.to +
        ' at turn end.' +
        (plan.fire[i] !== event.to
          ? ' Other effects bring it to ' + plan.fire[i] + '.'
          : ' No direct health loss.'),
    )
  if (v?.type === 'spread')
    return text(
      'Fire spread',
      'Adds ' + v.n + ' intensity at the arrow tip at turn end. Clear or freeze the source to stop it.',
    )
  return text(strength, 'Reduce to zero to extinguish. No action scheduled this turn.')
}
function placeTip(m, copy) {
  const tip = $('tip')
  if (m.name === 'port') {
    tip.hidden = true
    return
  }
  tip.innerHTML =
    '<small>' + esc(copy[2]) + '</small><h3>' + esc(copy[0]) + '</h3><div>' + esc(copy[1]) + '</div>'
  tip.hidden = false
  const [x, y] = m.x != null ? [m.x, m.y] : xy(m.i),
    w = tip.offsetWidth,
    h = tip.offsetHeight
  // Favor clear water over neighboring labels, panels, entry arrows and the pointer.
  let best = Infinity
  for (const [u, v] of [
    [x - w / 2, y - h - 58],
    [x - w / 2, y + 60],
    [x + 99, y - h / 2],
    [x - 99 - w, y - h / 2],
    [x - w - 54, y - h - 36],
    [x + 54, y - h - 36],
    [x - w - 54, y + 36],
    [x + 54, y + 36],
  ]) {
    const l = Math.min(1313 - w, Math.max(329, u)),
      t = Math.min(600 - h, Math.max(89, v))
    const overlaps = (a, b, rx, ry) => a + rx > l && a - rx < l + w && b + ry > t && b - ry < t + h
    let cost = (Math.abs(u - l) + Math.abs(v - t)) * 0.02
    for (const q of markers) if (overlaps(q.x, q.y, q.w / 2, q.h / 2)) cost += q.i === m.i ? 300 : 3
    if (overlaps(x, y, 62, 43)) cost += 500
    if (overlaps(...tipPointer, 37, 29)) cost += 1000
    if (cost < best) {
      tip.style.left = l + 'px'
      tip.style.top = t + 'px'
      best = cost
    }
  }
}
// Trace the exact badge boundary so nearby labels cannot be mistaken for it.
function focusMarker(m) {
  ctx.save()
  if (m.x != null) {
    ctx.beginPath()
    ctx.roundRect(
      m.x - m.w / 2 - 4,
      m.y - m.h / 2 - 4,
      m.w + 8,
      m.h + 8,
      m.name === 'port' || m.name === 'tile' ? 28 : 13,
    )
    ctx.lineWidth = 5
    ctx.strokeStyle = ink
    ctx.stroke()
    ctx.lineWidth = 2.75
    ctx.strokeStyle = '#ffdd83'
    ctx.stroke()
  } else {
    diamond(m.i, null, '#ffe7a0', 3.2)
  }
  ctx.restore()
}
function inspectGrid(b, a) {
  if (!tipPointer || modal || busy) return
  const hit = findHit(...tipPointer, b, a)
  if (!hit) return hideTip()
  const id = hit.i + '-' + hit.name
  if (hoverKey !== id) {
    const delay = $('tip').hidden ? 145 : 65
    hoverKey = id
    hoverTime = performance.now() + delay
  }
  if (hoverTime !== Infinity && performance.now() < hoverTime) return
  if (hoverTime !== Infinity) {
    const copy = explain(hit, b, a)
    if (!copy) return hideTip()
    placeTip(hit, copy)
    hoverTime = Infinity
  }
  if (!$('tip').hidden && hoverTime === Infinity) focusMarker(hit)
}
