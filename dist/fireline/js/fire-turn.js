// Resolve on a private copy and present one consequence at a time. The live
// campaign keeps its old hand and turn number until the last impact.
let fireTurn = null
const phaseNames = {
  slither: 'Serpent lands',
  depart: 'Serpent moves',
  siphon: 'Furnace fed',
  drain: 'Fuel drawn',
  haunt: 'Ghost rises',
  brood: 'Swarm spreads',
  gust: 'Chimney gust',
  roar: 'Caldera strike',
  outage: 'Blackout',
  squall: 'Black Sky',
  grow: 'Fire grows',
  attack: 'Settlement hit',
  spread: 'Fire spreads',
  strike: 'Arc strike',
  smoke: 'Smoke',
  shard: 'Icebreaker',
  ghost: 'Specter replay',
  ember: 'Flying embers',
  bolt: 'Lightning',
  feed: 'Crown fire',
  front: 'Fire front',
  surge: 'Boss surge',
  dry: 'Dry winds',
  tern: 'Tern flyover',
  auto: 'Dispatch',
  safe: 'All quiet',
}
const coolEvent = (e) => ['ghost', 'auto', 'shard', 'tern', 'bolt', 'strike', 'safe'].includes(e.type)
function beginFireTurn() {
  clearTip()
  resetSelection()
  $('toast').textContent = ''
  save(true)
  const result = structuredClone(s),
    events = [],
    board = structuredClone(s.b)
  closePart()
  potential = null
  paintRail()
  const { result: out, entries } = recorded(() => resolve(result, events))
  if (!events.length) events.push({ type: 'safe', i: board.ice.findIndex((n) => n > 0), j: -1 })
  busy = true
  fireTurn = {
    result,
    entries,
    events,
    out,
    board,
    hp: s.hp,
    index: 0,
    intents: board.intents.slice(),
    start: performance.now(),
    p: 0,
  }
  conduct()
  if (reduced.matches) return finishFireTurn()
  // Keep broken-link badges visible until the next wave.
  board.intents = board.intents.filter((x) => x.type === 'strike' || active(board, x))
  $('ui').classList.add('resolving')
  $('ui').inert = true
  $('phase').innerHTML = `<div id="ticker" class="panel">
    <div class="phaseTop"><span>Fire turn</span><div id="track">${events.map(() => '<i></i>').join('')}</div><span id="counter"></span></div>
    <div class="phaseMain"><div id="emblem"></div><div><h2 id="eventName"></h2><div id="eventText"></div></div><div id="change"></div></div>
    </div><button id="skipFire" class="btn">Skip ▸▸ <small>Space</small></button>`
  openEvent(fireTurn)
}
function openEvent(f) {
  const e = f.events[f.index],
    count = f.events.length
  f.current = e
  f.landed = false
  f.p = 0
  const clock = Math.max(390, Math.min(725, 5300 / count))
  f.ms = e.type === 'safe' ? 470 : clock + (e.harm || e.type === 'bolt' ? 115 : 0)
  f.color = e.type === 'ghost' ? '#d3b4ff' : coolEvent(e) ? '#8aeaff' : '#ffad49'
  const special = e.type === 'strike' && f.board.tower >= 0 && f.board.intact
  const descriptions = {
    slither: 'The head lands two levels stronger',
    depart: 'The head leaves this tile',
    siphon: 'Fuel feeds the core with one extra heat',
    drain: 'The furnace pulls heat from this neighbor',
    haunt: 'The beacon relights a cleared wisp',
    brood: 'The live hive sends a spark',
    gust: 'Wind feeds a fire down the corridor',
    roar: 'The boss source is still active',
    outage: 'The relay cuts the next refill',
    squall: 'Sky pressure bypasses shields',
    grow: 'Intensity rises on this tile',
    spread: e.from ? 'Embers add to the fire here' : 'Embers ignite a neighboring tile',
    attack: 'Fire damages the region',
    strike: special ? 'The tower loses its extra draw' : 'A live link hits the region',
    bolt: e.from ? 'Lightning intensifies this fire' : 'A new fire starts at the bolt',
    feed: 'A core feeds a neighbor',
    ember: 'Wind carries embers across the island',
    smoke: 'Even frozen fires contribute smoke',
    shard: 'A frozen clear hits a neighbor',
    ghost: 'The flight computer repeats your line',
    front: 'The burning edge intensifies',
    auto: 'An automatic drop hits the hottest fire',
    tern: 'Frozen fire takes a hit',
    surge: 'The boss damages the region',
    dry: 'Wind damage bypasses shields',
    safe: f.board.ice.some(Boolean) ? 'Frozen threats stay quiet' : 'No fires act this turn',
  }
  $('counter').textContent = pad(f.index + 1) + ' / ' + pad(count)
  $('ticker').style.setProperty('--accent', f.color)
  $('emblem').innerHTML = icon(
    ['bolt', 'strike'].includes(e.type)
      ? 'bolt'
      : ['ghost', 'tern', 'auto'].includes(e.type)
        ? 'A'
        : e.type === 'safe'
          ? 'trees'
          : 'F',
  )
  $('eventName').textContent = e.blocked && !e.harm ? 'Shield' : phaseNames[e.type]
  $('eventText').textContent = e.blocked
    ? 'Shield absorbs ' + e.blocked + (special ? ' · Tower offline' : '')
    : descriptions[e.type]
  $('change').textContent =
    e.type === 'outage'
      ? '−1 ENERGY'
      : e.type === 'depart'
        ? 'MOVING'
        : e.amount
          ? e.harm
            ? '−' + e.harm + ' ♥'
            : 'Blocked'
          : e.type === 'safe'
            ? '0 ♥'
            : e.from + ' → ' + (e.to || 'OUT')
  Array.from($('track').children).forEach(
    (el, k) => (el.className = k < f.index ? 'past' : k === f.index ? 'active' : ''),
  )
  $('emblem').animate(
    [
      { transform: 'scale(.76)', opacity: 0.5 },
      { transform: 'scale(1)', opacity: 1 },
    ],
    { duration: 175 },
  )
  sound(e.type === 'ghost' ? 11 : coolEvent(e) ? 4 : -11, 0.13)
  if (e.type === 'ghost') sound(e.to ? 14 : 18, 0.22, f.ms * 0.00057)
}
function landEvent(f) {
  f.landed = true
  const e = f.current,
    b = f.board
  if (e.slot != null) b.intents = b.intents.filter((x) => x !== f.intents[e.slot])
  if (e.type === 'strike') b.intact = false
  if (e.amount) {
    f.hp = Math.max(0, f.hp - e.harm)
    $('life').innerHTML = '<em>♥</em> ' + f.hp + '/24'
    $('life').animate(
      [
        { transform: 'scale(1.17)', color: e.harm ? '#ff815b' : mint },
        { transform: 'scale(1)', color: cream },
      ],
      { duration: 310 },
    )
  } else if (e.j >= 0) {
    if (e.type === 'slither') b.head = e.j
    b.fire[e.j] = e.to
    if (e.type === 'ghost') b.ice[e.j] = e.ice
    if (!e.to) {
      b.ice[e.j] = 0
      b.oil = b.oil.filter((i) => i !== e.j)
    }
    b.intents = b.intents.filter((x) => x.type === 'strike' || active(b, x))
  }
  $('change').animate(
    [
      { transform: 'scale(1.12)', color: '#fff' },
      { transform: 'scale(1)', color: f.color },
    ],
    { duration: 220 },
  )
  sound(e.harm ? -20 : e.type === 'bolt' ? 12 : e.type === 'safe' ? 8 : e.type === 'spread' ? -1 : -6, 0.26)
}
function tickFireTurn(now) {
  const f = fireTurn
  f.p = Math.max(0, (now - f.start) / f.ms)
  if (f.p >= 0.57 && !f.landed) landEvent(f)
  if (f.p >= 1) {
    if (f.index + 1 === f.events.length) return finishFireTurn()
    f.index++
    f.start = now
    openEvent(f)
  }
}
function finishFireTurn() {
  const f = fireTurn
  if (!f) return
  fireTurn = null
  $('ui').classList.remove('resolving')
  $('ui').inert = false
  $('phase').innerHTML = ''
  const keep = takeHand()
  s = f.result
  const turn = s.b.turn
  const { entries } = recorded(() => finishTurn(s))
  landWeather(turn, f.entries.concat(entries))
  if (training) advanceLesson()
  lastEnd = performance.now()
  busy = false
  render()
  if (s.screen === 'battle') {
    dealHand(keep, keep.length ? 0 : 90)
    if (!training) toast('Turn ' + s.b.turn + ' · ' + f.out.loss + ' damage · ' + spreadText(f.out.spread))
  }
  sound(s.screen === 'defeat' ? -22 : 3, 0.3)
}
// The path has an anticipation beat, a short moving trail and a local impact.
// Health is in the header above the canvas, so the last hit lights the DOM too.
function streak(ax, ay, bx, by, t, color, arcHeight, electric = false) {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.shadowColor = color
  ctx.shadowBlur = 10
  const point = (k) => [ax + (bx - ax) * k, ay + (by - ay) * k - Math.sin(k * Math.PI) * arcHeight]
  const [tx, ty] = point(t)
  ctx.beginPath()
  for (let k = 0; k <= 20; k++) {
    const q = Math.max(0, t - (1 - k / 20) * (electric ? 1 : 0.42))
    let [x, y] = point(q)
    if (electric && k && k < 20) {
      x += 17 * (noise(k + Math.floor(t * 8)) - 0.5)
      y += 20 * (noise(k + 72 + Math.floor(t * 9)) - 0.5)
    }
    ctx.lineTo(x, y)
  }
  for (const [width, c] of [
    [12, color + '66'],
    [5, color],
    [2, '#fffde6'],
  ]) {
    ctx.strokeStyle = c
    ctx.lineWidth = width
    ctx.stroke()
  }
  oval(tx, ty, 9, 9, '#fffce2', color, 4)
  ctx.restore()
}
function drawFireTurn(f) {
  // Its intent is locked at the old tile. Show the impact from where the head landed.
  const e =
      f.current.type === 'roar' && f.board.threat === 'Serpent'
        ? { ...f.current, i: f.board.head, j: f.board.head }
        : f.current,
    p = f.p,
    c = f.color,
    b = f.board
  if (e.type === 'safe' && e.i < 0) return
  const aim = e.j >= 0 ? e.j : e.i
  const [x, y] = aim >= 0 ? xy(aim) : [805, 274]
  const [sx, sy] = e.i >= 0 ? xy(e.i) : [x, y - 128]
  const charge = Math.min(1, p / 0.22),
    fly = Math.min(1, Math.max(0, (p - 0.18) / 0.39)),
    burst = Math.max(0, (p - 0.57) / 0.43)
  ctx.save()
  const focus = e.i >= 0 ? e.i : aim
  if (focus >= 0) {
    if (e.type === 'spread' || e.type === 'feed') {
      diamond(aim, c + '21', c, 3)
    }
    diamond(focus, c + '28', c, 4)
    oval(sx, e.i < 0 ? y : sy, 66 - 26 * charge, 34 - 12 * charge, null, c, 3)
  }
  if (e.type === 'strike') {
    const [u, v] = xy(e.link)
    diamond(e.link, '#66bbff22', c, 3)
    if (p < 0.67) streak(u, v, x, y, Math.min(1, p / 0.29), c, 0, true)
    if (b.tower >= 0 && p > 0.22 && p < 0.72)
      streak(x, y, ...xy(b.tower), Math.min(1, (p - 0.22) / 0.26), c, 12, true)
  }
  if (e.type === 'bolt' && p > 0.1 && p < 0.72) streak(x - 32, Math.max(82, y - 260), x, y, fly, c, 0, true)
  if (['spread', 'feed'].includes(e.type) && p > 0.13 && p < 0.65) streak(sx, sy, x, y, fly, c, 51)
  if (e.type === 'tern' || e.type === 'auto') {
    if (p < 0.57) streak(x - 80, y - 120, x, y, fly, c, 15)
    else splash(e.j, burst * 0.58, e.to === 0)
  }
  if (e.type === 'ember' && p < 0.66) streak(x - 190, Math.max(70, y - 140), x, y, fly, c, 48)
  if (['slither', 'siphon', 'haunt', 'brood', 'gust'].includes(e.type)) {
    const [ax, ay] = xy(e.link ?? e.i)
    if (p < 0.6) streak(ax, ay, x, y, fly, e.type === 'haunt' ? '#efd2ff' : gold, 42)
    else oval(x, y, 65 * burst, 30 * burst, null, gold, 3)
  }
  if (e.type === 'ghost') {
    let [ax, ay, angle] = port(e.a)
    streak(ax, ay, x, y, fly, c, 22)
    ctx.save()
    ctx.globalAlpha = 0.68 * Math.sin(Math.PI * p)
    plane(
      ax + (x - ax) * fly,
      ay + (y - ay) * fly - 43,
      170,
      Math.atan(Math.tan(angle)) + 0.12,
      Math.sign(Math.cos(angle)),
    )
    ctx.restore()
    if (p > 0.57) splash(e.j, burst * 0.58, e.to === 0)
  }
  if (e.type === 'shard') {
    if (p < 0.57) streak(...xy(e.shard), x, y, fly, c, 35)
    else splash(e.j, burst * 0.58, e.to === 0)
  }
  if (e.type === 'squall' || e.type === 'smoke' || e.type === 'dry' || e.type === 'surge') {
    ctx.save()
    ctx.globalAlpha = 0.72 * Math.sin(p * Math.PI)
    ctx.strokeStyle = c
    ctx.lineWidth = 3
    for (let k = 0; k < 9; k++) {
      const ax = 390 + frac(p * 0.76 + noise(k)) * 690,
        ay = 160 + noise(k + 5) * 270
      ctx.beginPath()
      ctx.moveTo(ax, ay)
      ctx.bezierCurveTo(ax + 33, ay - 20, ax + 83, ay + 23, ax + 146, ay - 27)
      ctx.stroke()
    }
    ctx.restore()
  }
  if (e.amount && p > 0.12 && p < 0.64) {
    const [u, v] = e.type === 'strike' && b.tower >= 0 ? xy(b.tower) : [x, y]
    streak(u, v - 6, 1393, 61, e.type === 'strike' ? Math.max(0, (fly - 0.29) / 0.71) : fly, c, 65)
  }
  if (p < 0.57 && ['grow', 'front'].includes(e.type)) {
    for (let k = 0; k < 3; k++) chevron(x, y - 38 - k * 14 - fly * 24, -Math.PI / 2, 1.15, c)
  }
  if (p >= 0.57) {
    ctx.globalAlpha = Math.min(1, (1 - burst) * 4)
    oval(x, y, 34 + burst * 72, 18 + burst * 38, null, c, 5 * (1 - burst) + 1)
    for (let k = 0; k < 21; k++) {
      const a = k * 2.4,
        r = burst * (54 + noise(k) * 56)
      oval(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.47 - burst * 35, 3, 3, k % 3 ? c : cream)
    }
    const labelText =
      e.type === 'outage'
        ? '−1 E'
        : e.type === 'depart'
          ? 'MOVE'
          : e.amount
            ? e.harm
              ? '−' + e.harm + ' ♥'
              : 'Blocked'
            : e.type === 'safe'
              ? 'Safe'
              : e.to === 0
                ? 'OUT'
                : (e.to > e.from ? '+' : '') + (e.to - e.from)
    badge(x, y - 53 - 21 * burst, labelText, ink, c, 86, 35)
  }
  ctx.restore()
}
