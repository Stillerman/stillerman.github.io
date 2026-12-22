// Landscape is a painted plate. Geometry, forecasts, fire, flight and water are live.
const $ = (id) => document.getElementById(id)
const canvas = $('scene'),
  ctx = canvas.getContext('2d'),
  D = Math.min(matchMedia('(pointer:coarse)').matches ? 1 : 1.5, devicePixelRatio || 1)
canvas.width = 1600 * D
canvas.height = 900 * D
ctx.scale(D, D)
const images = {}
for (let k of [
  'lavaIsle',
  'lavaSea',
  'gridIsle',
  'gridSea',
  'dawnSea',
  'cinderIsle',
  'snowIsle',
  'landmarks',

  'island',
  'cards',
  'sea',
  'hangar',
  'route',
]) {
  // Request only the island and shoreline actually used by a scene.
  Object.defineProperty(images, k, {
    configurable: true,
    get() {
      const img = new Image()
      img.src = assets[k]
      Object.defineProperty(images, k, { value: img })
      return img
    },
  })
}
const ink = '#062124',
  cream = '#ffebc5',
  mint = '#87ffe2',
  gold = '#ffc459'
const W = 98,
  H = 48
function xy(i) {
  let r = Math.floor(i / 5),
    c = i % 5
  return [808 + (r + c - 4) * W, 349 + (r - c) * H]
}
function port(n) {
  let [x, y] = xy(lines[n][0]),
    [u, v] = xy(lines[n][1])
  return [x + (x - u) * 0.81, y + (y - v) * 0.81, Math.atan2(v - y, u - x)]
}
function poly(points, fill, stroke, width = 2) {
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = width
    ctx.stroke()
  }
}
function oval(x, y, w, h, fill, stroke, width = 2) {
  ctx.beginPath()
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = width
    ctx.stroke()
  }
}
function label(text, x, y, size, color, outline = 0) {
  ctx.font = size + 'px Cond'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (outline) {
    ctx.strokeStyle = ink
    ctx.lineJoin = 'round'
    ctx.lineWidth = outline
    ctx.strokeText(text, x, y)
  }
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
}
function diamond(i, fill, color, width) {
  let [x, y] = xy(i)
  poly(
    [
      [x - W, y],
      [x, y - H],
      [x + W, y],
      [x, y + H],
    ],
    fill,
    color,
    width,
  )
}
function chevron(x, y, angle, size, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(size, size)
  poly(
    [
      [-8, -10],
      [1, -10],
      [10, 0],
      [1, 10],
      [-8, 10],
      [0, 0],
    ],
    color,
    ink,
    1,
  )
  ctx.restore()
}
const frac = (x) => x - Math.floor(x),
  noise = (i) => frac(Math.sin(i * 279.4 + 31.1) * 14913.3)
function arrow(i, j, color) {
  let [x, y] = xy(i),
    [u, v] = xy(j),
    dx = u - x,
    dy = v - y,
    angle = Math.atan2(dy, dx)
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  poly(
    [
      [31, -4],
      [78, -4],
      [78, -11],
      [101, 0],
      [78, 11],
      [78, 4],
      [31, 4],
    ],
    color,
    '#56170c',
    2,
  )
  ctx.restore()
}
let badgeTile = -1,
  badgeIntent
function badge(x, y, text, fill = ink, color = cream, w = 47, h = 27) {
  if (film) return
  if (pocket.matches) {
    w *= 1.12
    h *= 1.17
  }
  if (badgeTile >= 0) marker(badgeTile, text, x, y, w, h, badgeIntent)
  ctx.beginPath()
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 10)
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = color
  ctx.lineWidth = 1.6
  ctx.stroke()
  label(text, x, y - 1, pocket.matches ? 25 : 21, color)
}
function paintIntents(b, after, t) {
  for (let x of b.intents) if (x.type === 'strike' && active(after, x)) arc(x.i, x.link, t)
  for (let i of ids)
    if (!b.fire[i] && after.fire[i] > 0) {
      let [x, y] = xy(i)
      badgeTile = i
      badge(x, y, 'SPILL ' + after.fire[i], '#70132f', cream, 82)
    }
  for (let v of b.intents) {
    badgeTile = v.j
    badgeIntent = v
    let [x, y] = xy(v.j)
    if (v.type === 'ember') {
      badge(x, y, 'EMBER +' + v.n, '#693022', cream, 93)
      continue
    }
    if (v.type === 'bolt') {
      badge(x, y, 'ϟ +' + v.n, '#421c24', gold, 58)
      continue
    }
    if (!active(after, v)) continue
    if (v.type === 'spread') arrow(v.i, v.j, '#ff692f')
    if (['feed', 'front'].includes(v.type)) badge(x, y - 36, '+2', '#a43211', gold)
  }
  badgeIntent = null
  for (let i of ids)
    if (b.fire[i]) {
      badgeTile = i
      let [x, y] = xy(i),
        n = after.fire[i],
        ice = after.ice[i]
      let v = b.intents.find((v) => v.i === i),
        changed = n !== b.fire[i]
      marker(i, 'tile', x, y - 5, 44, 44)
      oval(
        x,
        y - 5,
        pocket.matches ? 26 : 23,
        pocket.matches ? 26 : 23,
        ink,
        changed ? mint : ice ? '#90fbff' : gold,
        3,
      )
      label(b.fire[i], x, y - 7, pocket.matches ? 39 : 33, cream)
      if (n && b.intents.some((q) => q.i === i && q.type === 'feed'))
        badge(x, y - 38, 'CORE', '#531835', '#ffdc84', 57, 23)
      if (b.oil.includes(i)) badge(x - 42, y - 12, 'OIL', '#59112d', '#ffcc99', 42, 24)
      if (changed) badge(x, y + 25, n ? '→ ' + n : 'OUT', mint, ink, 54, 24)
      if (!n) continue
      if (ice) badge(x + 41, y - 12, '❄' + ice, '#065473', '#cffcff', 45)
      else if (v?.type === 'strike')
        badge(
          x + 43,
          y - 10,
          active(after, v) ? '♥3' : 'OFF',
          active(after, v) ? '#12469d' : ink,
          active(after, v) ? cream : mint,
          46,
        )
      else if (v?.type === 'attack') badge(x + 42, y - 10, '♥' + damage(n), '#92250d', '#fff2cd', 44)
      else if (v?.type === 'grow') badge(x + 41, y - 10, '+' + v.n, '#722c0c', '#ffe195', 39)
    }
}
function plane(x, y, w, angle = 0, flip = 1) {
  const yaw = Math.atan2((Math.sin(angle) / 0.512) * flip, Math.cos(angle) * flip)
  airplaneRenderer.draw(s.airframe, x, y, w, yaw, 0.25, 0.04, performance.now() / 1000, 46)
}
let frameTime = 0
function drawScene(now) {
  requestAnimationFrame(drawScene)
  if (!s || modal || document.hidden) return
  if (!anim && !fireTurn && now - frameTime < (reduced.matches ? 65 : mixSettings.economy ? 32 : 12))
    return
  frameTime = now
  if (curtain?.run === s) return stepCredits(now)
  if (s.screen !== 'battle') return airfieldLight(now)
  if (sceneBoard !== s.b) prepareForest(s.b)
  if (fireTurn) tickFireTurn(now)
  if (s.screen !== 'battle') return
  markers.length = 0
  let b = fireTurn?.board || s.b,
    t = reduced.matches ? 0 : now / 1000
  if (anim) now = anim.time + (now - anim.time) * anim.rate
  if (anim) {
    b = { ...b, fire: b.fire.slice() }
    for (let e of anim.events)
      if ((now - anim.time) / 1000 > impact(e.i, 0)) {
        if (e.kind === 'lake') b.lakes = b.lakes.filter((i) => i !== e.i)
        if (e.kind === 'save') b.camps = b.camps.filter((i) => i !== e.i)
        if (e.kind === 'spill') b.fire[e.i] = e.n
      }
    anim.log.forEach((e, k) => {
      if ((now - anim.time) / 1000 > impact(e.i, k)) b.fire[e.i] = e.to
    })
  }
  ctx.clearRect(0, 0, 1600, 900)
  ocean(t, b.scene)
  surf(t, b.scene)
  const plate = images[b.scene + 'Isle'] || images.island
  coast(b, plate, t)
  let line = selected >= 0 && info(b.hand[selected]).aim === 'line'
  let path = line && target != null ? flightPath(b, target, b.hand[selected]) : []
  let after = anim ? b : preview?.s.b || b
  ground(b, after, t)
  forest(b, t)
  if (!film) {
    for (let i of ids) if (!b.sea.includes(i)) diamond(i, null, '#102319cd', 5)
    for (let i of ids) if (!b.sea.includes(i)) diamond(i, null, '#eac571bd', 1.6)
    for (let i of ids)
      if (
        path.includes(i) ||
        (target != null &&
          key(b.hand[selected]) === 'cross' &&
          [...crossLine(b, target, false), ...crossLine(b, target, true)].includes(i)) ||
        (!line && target === i && info(b.hand[selected])?.aim === 'tile') ||
        after.fire[i] !== b.fire[i] ||
        after.ice[i] !== b.ice[i]
      )
        diamond(i, '#3affb54f', mint, 3.5)
    if (!anim && !fireTurn && after.recorded) drawGhostRoute(after, t)
  }
  for (let i of b.peaks) mountain(i)
  for (let i of ids) if (b.fire[i]) smoke(i, t, b.fire[i])
  for (let i of ids)
    if (b.fire[i])
      flame(
        i,
        b.fire[i],
        t,
        b.ice[i],
        b.oil.includes(i),
        b.intents.some((x) => x.type === 'strike' && (x.i === i || x.link === i)),
      )
  weather(b, t)
  if (!film && !anim) {
    if (path.length && !anim) {
      let [x, y, a] = port(target)
      for (let k = 0; k < Math.round(3.6 * path.length); k++) {
        let f = 26 + k * 30 + frac(t * 1.3) * 30
        chevron(x + Math.cos(a) * f, y + Math.sin(a) * f, a, 1, mint)
      }
    }
    badgeTile = -1
    paintIntents(b, after, t)
    for (let i of b.peaks) ridgeLabel(i)
    sites(b, after, t)
    if (!fireTurn && !anim) markFronts(b, after, t)
    if (!anim && !fireTurn && after.recorded) drawGhostHits(preview?.forecast || liveForecast)
    badgeTile = -1
  } else sites(b, after, t)
  if (!anim) holding(t, 1)
  if (!film && line && !anim)
    for (let n of aims(s, b.hand[selected])) {
      let [x, y, a] = port(n)
      marker(n, 'port', x, y, 44, 44)
      oval(
        x,
        y,
        pocket.matches ? 29 : 21,
        pocket.matches ? 29 : 21,
        n === target ? mint : ink,
        n === target ? cream : mint,
        2.5,
      )
      chevron(x, y, a, pocket.matches ? 1.65 : 1.3, n === target ? ink : mint)
    }
  if (!film && training && !busy) lessonMarker(t)
  if (!busy && !film) inspectGrid(b, after)
  if (fireTurn) drawFireTurn(fireTurn)
  if (anim) {
    flight(now)
    let remaining = (anim.duration - now + anim.time) / 1000
    if (remaining < 0.26) holding(t, Math.max(0, 1 - remaining / 0.26))
  }
}
