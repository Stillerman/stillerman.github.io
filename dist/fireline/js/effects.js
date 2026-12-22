// Painted reflections are refracted by moving bands of water. Keep the coast still.
const seaName = (b) =>
  b.scene === 'lava' ? 'lavaSea' : b.scene === 'grid' ? 'gridSea' : b.scene === 'snow' ? 'dawnSea' : 'sea'
let seaPlate, seaSource
function surf(t, scene) {
  ctx.save()
  for (let side of [-1, 1])
    for (let k = 0; k < 110; k++) {
      let f = frac(k * 0.1618 + t * 0.13)
      let d = 4 + noise(k) * 486
      let x = 808 + side * d,
        y = 630 - d * 0.51 + f * 37 + Math.sin(t * 2 + d * 0.09) * 3
      ctx.globalAlpha = 0.62 * Math.sin(Math.PI * f)
      ctx.strokeStyle = scene === 'grid' ? '#a9d9ff' : '#afffec'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(x + side * 8, y - 1, x + side * 18, y - 8)
      ctx.stroke()
    }
  ctx.restore()
}
function ocean(t, scene,plate) {
  const im = images[plate||seaName(s.b)]
  if (!im.naturalWidth) return
  if (!seaPlate || seaSource !== im) {
    seaSource = im
    seaPlate = document.createElement('canvas')
    seaPlate.width = 1600
    seaPlate.height = 900
    seaPlate.getContext('2d').drawImage(im, 0, 0, 1600, 900)
  }
  ctx.save()
  if (film) ctx.drawImage(im, 0, 0, 1600, 900)
  ctx.beginPath()
  if (scene === 'pine' || scene === 'cinder') {
    ctx.moveTo(0, 218)
    ctx.lineTo(220, 201)
    ctx.lineTo(254, 142)
    ctx.lineTo(913, 114)
    ctx.lineTo(1273, 116)
    ctx.lineTo(1333, 193)
    ctx.lineTo(1600, 234)
    ctx.lineTo(1600, 448)
    ctx.lineTo(1490, 443)
    ctx.lineTo(1323, 541)
    ctx.lineTo(1400, 652)
    ctx.lineTo(1600, 661)
    ctx.lineTo(1600, 700)
    ctx.lineTo(0, 700)
  } else ctx.rect(0, scene === 'grid' ? 181 : 150, 1600, 560)
  ctx.closePath()
  ctx.clip()
  for (let y = 112; y < 700; y += 3) {
    let d = (y - 60) / 540
    let wave =
      Math.sin(y * 0.058 + t * 1.67) +
      0.44 * Math.sin(y * 0.295 - t * 2.25) +
      0.26 * Math.cos(y * 0.74 + t * 3.4)
    let x = (4.5 + 6 * d) * wave,
      v = (1.8 + 1.6 * d) * Math.sin(y * 0.157 + t * 2.1)
    ctx.drawImage(seaPlate, 0, y + v, 1600, 4, x, y, 1600, 4)
  }
  for (let i = 0; i < 470; i++) {
    let sun = i < 195
    let y = 113 + noise(i * 11.21) * (sun ? 337 : 580)
    let q = t * (0.34 + noise(i + 10) * 0.36) + noise(i + 1)
    let f = frac(q),
      a = Math.pow(Math.sin(Math.PI * f), 4)
    if (a < 0.06) continue
    let x =
      (sun
        ? (scene === 'snow' ? 196 : scene === 'grid' ? 1370 : 1205) +
          (noise(i + 133) - 0.5) * (155 + y * 0.88)
        : noise(i + 8) * 1600) +
      f * 30 +
      9 * Math.sin(t + y * 0.1)
    y += Math.sin(i + t * 1.9) * 3
    let length = (6 + noise(i * 3) * 28) * a
    ctx.globalAlpha = a * (sun ? 0.83 : 0.55)
    ctx.fillStyle = sun ? '#ffdf9c' : '#91fff5'
    ctx.fillRect(x, y, length * 0.76, 1 + noise(i + 44) * 1.5)
    ctx.fillRect(x + 4, y + 3, length * 0.4, 1)
    if (sun && a > 0.8 && i % 5 === 0) {
      ctx.fillStyle = '#fffae2'
      ctx.fillRect(x + 7, y - 5 * a, 1.4, 11 * a)
      ctx.fillRect(x + 2, y, 11, 2)
    }
  }
  ctx.restore()
}
function landmark(k, x, y, w, h) {
  const cuts = [
    [50, 92, 646, 408],
    [936, 0, 436, 519],
    [20, 599, 725, 352],
    [812, 580, 714, 424],
  ]
  ctx.drawImage(images.landmarks, ...cuts[k], x - w / 2, y - h / 2, w, h)
}
function ground(b, after, t) {
  for (let i of b.water) {
    let [x, y] = xy(i)
    const full = b.lakes.includes(i)
    ctx.save()
    if (!full) ctx.globalAlpha = 0.5
    landmark(2, x, y, 154, 64)
    if (full)
      for (let k = 0; k < 8; k++) {
        let f = frac(k * 0.13 + t * 0.53)
        ctx.globalAlpha = Math.sin(Math.PI * f)
        ctx.fillStyle = '#c2fff0'
        ctx.fillRect(x - 48 + noise(i + k) * 77 + f * 18, y - 12 + k * 4, 8 + 11 * Math.sin(Math.PI * f), 2)
      }
    ctx.restore()
  }
}
function sites(b, after, t) {
  for (let i of b.water) {
    let [x, y] = xy(i),
      full = b.lakes.includes(i),
      used = full && !after.lakes.includes(i)
    badgeTile = i
    badge(
      x,
      y + 12,
      full
        ? used
          ? 'SCOOP +2'
          : b.spring === i
            ? 'RIVER +2'
            : 'LAKE +2'
        : b.spring === i
          ? 'REFILL'
          : 'DRY',
      used ? mint : ink,
      used ? ink : full ? '#78edff' : '#d6c9be',
      full ? 84 : 52,
      25,
    )
  }
  for (let i of b.camps) {
    let [x, y] = xy(i)
    let saved = !after.camps.includes(i)
    oval(x, y, 71, 26, '#c5911b66', saved ? mint : gold, 2 + Math.sin(t * 5))
    badgeTile = i
    marker(i, 'tent', x, y - 14, 100, 62)
    landmark(0, x, y - 14, 117, 74)
    badge(x, y + 22, saved ? 'LIFT ✓' : 'SOS · 3', saved ? mint : '#ffcb58', ink, 75, 25)
  }
  if (b.rail >= 0 && b.freight) {
    let [x, y] = xy(b.rail)
    badgeTile = b.rail
    marker(b.rail, 'truck', x, y - 12, 99, 56)
    landmark(3, x, y - 12, 109, 61)
    badge(x, y + 22, after.freight ? 'SUPPLY' : '+1 ⚡', ink, gold, 78)
  }
  if (b.tower >= 0) {
    let [x, y] = xy(b.tower)
    badgeTile = b.tower
    marker(b.tower, 'tower', x, y - 24, 60, 80)
    landmark(1, x, y - 24, 78, 92)
    badge(x, y + 21, b.intact ? 'ONLINE' : 'OFFLINE', ink, b.intact ? mint : '#ff9360', 88, 26)
  }
}
function arc(i, j, t) {
  let [x, y] = xy(i),
    [u, v] = xy(j)
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x, y)
  let n = Math.ceil(Math.hypot(x - u, y - v) / 11)
  for (let k = 1; k < n; k++) {
    let f = k / n,
      a = 14 * (noise(k + i * 55 + Math.floor(t * 13)) - 0.5)
    ctx.lineTo(x + f * (u - x) + a * 0.7, y + f * (v - y) + a)
  }
  ctx.lineTo(u, v)
  ctx.lineJoin = 'round'
  for (let [w, c] of [
    [13, '#284be677'],
    [6, '#107fd7'],
    [3, '#bfffff'],
  ]) {
    ctx.lineWidth = w
    ctx.strokeStyle = c
    ctx.stroke()
  }
  ctx.restore()
}
function smoke(i, t, n) {
  let [x, y] = xy(i)
  ctx.save()
  for (let k = 0; k < 23; k++) {
    let f = frac(t * (0.29 + 0.05 * noise(k)) + k / 23 + noise(i))
    let radius = (9 + f * 22) * Math.min(1, n * 0.18 + 0.64)
    let dx = x + f * 55 + Math.sin(i + k + f * 6) * 16 + 10 * Math.sin(t * 0.87 + f * 5)
    let dy = y - 19 - f * (113 + n * 4)
    ctx.globalAlpha = Math.pow(1 - f, 1.2) * 0.86
    oval(dx, dy, radius, radius * 1.17, k % 3 ? '#261f2c' : '#803b31')
    oval(dx + radius * 0.8, dy + 4, radius * 0.7, radius * 0.71, k % 2 ? '#493337' : '#562a27')
  }
  ctx.restore()
}
function flame(i, n, t, ice, oil, electric) {
  let [x, y] = xy(i),
    h = 47 + Math.min(n, 8) * 5
  let colors = ice
    ? ['#0a6da8', '#23ace0', '#78efff', '#fff']
    : electric
      ? ['#2743dc', '#087ef6', '#31dfff', '#fcfffc']
      : oil
        ? ['#5d123c', '#d42a16', '#ff7631', '#ffe280']
        : ['#c42e0d', '#ff550b', '#ffb300', '#fffa9b']
  ctx.save()
  ctx.translate(x, y + 12)
  let glow = ctx.createRadialGradient(0, -21, 1, 0, -21, 86 + Math.sin(t * 9 + i) * 6)
  glow.addColorStop(0, colors[2])
  glow.addColorStop(0.44, colors[1] + '93')
  glow.addColorStop(1, colors[1] + '00')
  ctx.fillStyle = glow
  ctx.fillRect(-95, -120, 190, 199)
  oval(0, 0, 55, 13, colors[0])
  // Each tongue uses the same phase for each successive color layer.
  for (let layer = 0; layer < 4; layer++) {
    ctx.fillStyle = colors[layer]
    ctx.beginPath()
    for (let k = -7; k <= 7; k++) {
      let q = k * 7.4,
        phase = i * 7 + k * 4.36,
        a = Math.sin(t * 7 + phase),
        wind = Math.cos(t * 4.7 + phase) * 8
      let v =
        h *
        (0.84 + 0.26 * a + 0.21 * Math.sin(phase) + 0.15 * Math.sin(t * 11.3 + k)) *
        (1 - Math.abs(k) / 11) *
        (1 - layer * 0.2)
      let w = 11 - layer * 1.6
      ctx.moveTo(q - w, 0)
      ctx.bezierCurveTo(q - w * 1.23, -v * 0.44, q + wind, -v * 0.54, q + 8 + a * 9, -v)
      ctx.bezierCurveTo(q + 1, -v * 0.47, q + w * 1.85, -v * 0.44, q + w, 0)
    }
    ctx.fill()
  }
  // Charcoal silhouettes and burning snags anchor the flames to the tile.
  for (let k = -4; k <= 4; k++) {
    const dx = k * 11 + noise(k + i) * 4,
      dy = 3 + Math.cos(k) * 3
    const h = (0.42 + noise(13 * k + i) * 0.66) * 25
    poly(
      [
        [dx - 8, dy + 5],
        [dx - 3, dy - h * 0.45],
        [dx - 5, dy - h * 0.45],
        [dx, dy - h],
        [dx + 4, dy - h * 0.45],
        [dx + 2, dy - h * 0.45],
        [dx + 8, dy + 5],
      ],
      ice ? '#095a87' : '#441923db',
    )
    oval(dx, dy + 6, 7, 2, colors[1])
    if (k % 2) oval(dx - 2, dy - h * 0.55, 1.3, 3, colors[3])
  }
  for (let k = 0; k < 38; k++) {
    let f = frac(noise(k + i * 333) + t * (0.43 + noise(k + 2) * 0.54)),
      a = 1 - f
    let dx = (noise(k * 2 + 5) - 0.5) * 107 + f * 40 + Math.sin(k + f * 8) * 10,
      dy = -f * (94 + noise(k) * 58)
    ctx.globalAlpha = 0.6 + a * 0.4
    ctx.fillStyle = colors[2 + (k % 2)]
    ctx.fillRect(dx, dy, 1 + 2 * a, 2 + 4 * a)
  }
  ctx.restore()
}
// Impact timings use the actual order of cells, even on a sparse pass.
function impact(i, k) {
  let { path, log } = anim
  if (anim.times && log[k]?.i === i) return anim.times[k]
  if (path.length > 1 && path.includes(i)) return 0.43 + (0.52 * path.indexOf(i)) / (path.length - 1)
  return 0.33 + (0.23 * k) / Math.max(1, log.length)
}
// Resolve cascades in log order even when a chain jumps off the original line.
function scheduleDrops() {
  const { path, log } = anim,
    long = path.length > 1
  let last = 0
  let arr = log.map((e, k) => {
    let base =
      long && path.includes(e.i)
        ? 0.43 + (0.52 * path.indexOf(e.i)) / (path.length - 1)
        : 0.33 + (0.23 * k) / log.length
    return (last = Math.max(base, last + (e.shard != null || e.overflow != null ? 0.112 : 0.066)))
  })
  const finish = long ? 1.27 : 0.93,
    ratio = Math.min(1, (finish - 0.3) / Math.max(0.01, last - 0.3))
  anim.times = arr.map((t) => 0.3 + (t - 0.3) * ratio)
  anim.duration = Math.max(anim.duration, last > finish ? finish * 1000 + 560 : last * 1000 + 530)
}
function splash(i, age, clear) {
  if (age < 0 || age > 0.64) return
  let [x, y] = xy(i),
    f = age / 0.64
  ctx.save()
  ctx.globalAlpha = (1 - f) * 0.93
  oval(x, y, 12 + f * 74, 5 + f * 31, null, '#b7faff', 4 * (1 - f))
  for (let k = 0; k < 35; k++) {
    let dx = (noise(k) - 0.5) * f * 165,
      dy = (f * f - f) * 165 * noise(k + 18) - f * 32
    if (k < 13 && clear) {
      let r = 7 + f * 16
      oval(x + dx, y + dy, r, r * 1.35, '#d4f9eecc')
    } else oval(x + dx, y + dy, 2.4, 4.4, k % 3 ? '#dcffff' : '#78ebff')
  }
  ctx.restore()
}
function flight(now) {
  let { path, time, log, chain, events, duration } = anim
  let t = Math.max(0, (now - time) / 1000),
    long = path.length > 1
  let [sx, sy] = xy(path[0]),
    [ex, ey] = xy(path.at(-1))
  let dx = long ? ex - sx : 252,
    dy = long ? ey - sy : -122
  if (!long) {
    sx -= 126
    sy += 61
  }
  let at = (g) => {
    let u = long ? (g - 0.21) / 0.52 : (g - 0.11) / 0.38
    return [sx + dx * u, sy + dy * u - 88 - 110 * Math.pow(Math.max(0, u - 0.88), 2)]
  }
  // A continuous ribbon and suspended spray fall ballistically from the hull.
  ctx.save()
  for (let j = 0; j < 120; j++) {
    let age = j * 0.00232,
      release = t - age
    let scoop = events.find((e) => e.kind === 'lake')
    let open = scoop && path.indexOf(scoop.i) === 0 ? 0.265 : long ? 0.16 : 0.09
    if (release < open || release > (long ? 0.745 : 0.42)) continue
    let [x, y] = at(release)
    if (anim.scout) {
      ctx.globalAlpha = 0.7 * (1 - age / 0.28)
      for (const offset of [-32, 32]) oval(x + offset * 0.25, y + offset, 3 + age * 7, 2 + age * 4, '#dffff1')
      continue
    }
    y += 21 + 1380 * age * age
    let r = 4 + age * 45
    ctx.globalAlpha = 0.85 * Math.min(1, (0.28 - age) * 12)
    oval(
      x,
      y,
      r,
      r * 0.68,
      book.finish && !training
        ? j % 3
          ? currentFinish()[2]
          : currentFinish()[3]
        : j % 4
          ? '#cdf8fc'
          : '#9be1f3',
    )
    let d = noise(j + Math.floor(t * 40))
    oval(x + (d - 0.5) * r * 3, y + Math.sin(j * 5) * r, 3 + d * 5, 3 + d * 7, j % 2 ? '#ffffde' : '#60ccdc')
  }
  ctx.restore()
  let kills = 0
  for (let [k, e] of log.entries()) {
    let age = t - impact(e.i, k)
    const source = e.shard ?? e.overflow
    if (source != null && age >= -0.11 && age < 0.04) {
      const [ax, ay] = xy(source),
        [bx, by] = xy(e.i)
      streak(ax, ay, bx, by, Math.min(1, (age + 0.11) / 0.11), e.shard != null ? '#c1fbff' : '#ffdf72', 42)
    }
    if (age < 0) continue
    if (!e.to) kills++
    splash(e.i, age, !e.to)
    if (!film && age < 0.58) {
      ctx.globalAlpha = Math.min(1, (0.58 - age) * 6)
      label(e.to ? '−' + (e.from - e.to) : 'OUT!', ...offset(e.i, 0, -19 - age * 98), 34, mint, 6)
      ctx.globalAlpha = 1
    }
  }
  for (let e of events) {
    let age = t - impact(e.i, 0)
    if (age < 0 || age > 0.68 || e.kind === 'miss') continue
    let [x, y] = xy(e.i)
    if (e.kind === 'lake') splash(e.i, age, false)
    if (e.kind === 'save') {
      for (let k = 0; k < 26; k++) {
        let f = age / 0.68,
          a = k * 2.4,
          d = (16 + noise(k + 16) * 54) * Math.sqrt(f)
        ctx.globalAlpha = 1 - f
        oval(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 - f * 33, 2, 4, k % 2 ? mint : gold)
      }
    }
    ctx.globalAlpha = Math.min(1, (0.68 - age) * 7)
    if (!film)
      label(
        e.kind === 'cache'
          ? 'CACHE +24'
          : e.kind === 'save'
            ? 'CREW ABOARD!'
            : e.kind === 'lake'
              ? '+2 WATER'
              : e.kind === 'rail'
                ? '+1 ENERGY'
                : 'SPILL!',
        x,
        y - 50 - age * 105,
        34,
        gold,
        7,
      )
    ctx.globalAlpha = 1
  }
  const [x, y] = at(t)
  const climb = Math.max(0, t - (long ? 0.71 : 0.39))
  const approach = Math.max(0, 1 - t / 0.21)
  const facing = Math.sign(dx)
  const bank = facing * (-0.52 * approach + 0.12 + Math.min(0.78, climb * 2.4))
  const yaw = Math.atan2(dy / 0.512, dx) + facing * climb * 0.55
  const scale = (long ? 281 : 251) * (1.1 - 0.19 * t)
  const opacity = Math.min(1, t * 7, Math.max(0, 1.18 - climb * 2.9))
  if (approach) holding(performance.now() / 1000, approach)
  if (opacity > 0)
    airplaneRenderer.draw(
      s.airframe,
      x,
      y,
      scale,
      yaw,
      bank,
      0.035 + Math.min(0.48, climb * 0.9),
      now / 1000,
      Math.min(105, 69 + climb * 79),
      opacity,
      0.27 * Math.sin(t * 11) ** 2,
    )
  if (film) return
  if (anim.signals.length && t > 0.3) {
    ctx.save()
    ctx.globalAlpha = Math.min(1, (t - 0.3) * 5)
    label(anim.signals.slice(0, 2).join(' · ').toUpperCase(), 805, 598, 30, cream, 6)
    ctx.restore()
  }
  if (kills > 1) comboStamp(kills, t, now)
}
function offset(i, x, y) {
  let [a, b] = xy(i)
  return [a + x, b + y]
}
