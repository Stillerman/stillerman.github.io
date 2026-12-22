// The painted coast stays fixed to the 25 logical cells. New crowns, wet ash,
// weather and telemetry are presentation state only and never consume the RNG.
let flightFloor = 340
let sceneBoard,
  groves = [],
  scars = new Set(),
  boardSignature = '',
  launched = 0
function prepareForest(b) {
  sceneBoard = b
  const signature = [s.seed, s.stage, b.name, b.scene, training?.step].join(':')
  if (signature !== boardSignature) {
    scars.clear()
    boardSignature = signature
    launched = performance.now()
  }
  groves = ids
    .filter(
      (i) =>
        !b.sea.includes(i) &&
        !b.water.includes(i) &&
        !b.camps.includes(i) &&
        !b.peaks.includes(i) &&
        i !== b.tower &&
        i !== b.rail,
    )
    .flatMap((i) => {
      let [x, y] = xy(i)
      return Array.from({ length: 6 }, (_, j) => {
        const k = i * 135 + j * 7,
          r = noise(k + 0.5) * 1.4 - 0.7,
          c = noise(k + 0.9) * 1.4 - 0.7
        return { i, x: x + (r + c) * 55, y: y + (r - c) * 24, h: 14 + noise(k + 3) * 26, k }
      })
    })
    .sort((a, b) => a.y - b.y)
}
function rememberClears(result) {
  for (const h of result.log || []) if (!h.to) scars.add(h.i)
}
function forest(b, t) {
  ctx.save()
  for (const i of scars) {
    if (b.fire[i]) continue
    const [x, y] = xy(i)
    oval(x, y, 61, 19, '#03202677')
    for (let j = 0; j < 4; j++) {
      const f = frac(t * 0.45 + noise(j + i * 9))
      ctx.globalAlpha = 0.25 * Math.sin(f * 3.14159)
      oval(x + (noise(j + i) - 0.5) * 78 + f * 17, y - 12 - 44 * f, 7 + f * 12, 13 + 13 * f, '#d8faf5')
    }
    ctx.globalAlpha = 1
  }
  const light = b.scene === 'snow' ? '#e5ecd9' : b.scene === 'lava' ? '#ce7846' : '#97aa59'
  for (const { i, x, y, h, k } of groves) {
    if (mixSettings.economy && k % 2) continue
    const burning = b.fire[i] > 0,
      ash = !burning && scars.has(i)
    const sway = Math.sin(t * 1.32 + x * 0.041) * 0.8 + Math.sin(t * 2.2 + y) * 0.6
    ctx.fillStyle = '#0c1e25'
    ctx.fillRect(x - 1, y - h * 0.77, 2.4, h * 0.78)
    if (ash) {
      ctx.fillStyle = '#412e24'
      ctx.fillRect(x - 2, y - h * 0.52, 4, h * 0.5)
      ctx.fillStyle = '#72c5a5'
      ctx.fillRect(x - 1, y - 5, 3, 4)
      continue
    }
    const side = burning ? '#5e2816' : '#073a33'
    for (let j = 0; j < 3; j++) {
      const v = h * (0.18 + j * 0.235),
        w = h * (0.29 - j * 0.044),
        l = y - v
      poly(
        [
          [x - w, l],
          [x + sway, l - h * 0.42],
          [x + w, l],
          [x, l + 1.4],
        ],
        j === 2 ? side : '#082e2c',
      )
      poly(
        [
          [x + sway, l - h * 0.42],
          [x + w, l],
          [x + 0.43 * w, l - 2],
          [x + 0.27 * w, l + 1],
        ],
        burning ? '#ff8e29' : light,
      )
    }
  }
  ctx.restore()
}
function weather(b, t) {
  if (reduced.matches || mixSettings.economy) return
  ctx.save()
  const snow = b.scene === 'snow',
    storm = b.scene === 'grid',
    lava = b.scene === 'lava'
  if (snow || storm || lava) {
    ctx.fillStyle = snow ? '#fff7e8' : storm ? '#beeaff' : '#ffb546'
    for (let j = 1; j < 135; j++) {
      const d = noise(j),
        k = t * (0.15 + 0.21 * d)
      const x = frac(noise(j * 111) + k * (storm ? -0.14 : 0.08)) * 1600
      const y = frac(noise(j * 35) + k * (storm ? 1.8 : lava ? -0.35 : 0.27)) * 700
      ctx.globalAlpha = (0.16 + 0.45 * d) * Math.min(1, y / 90, (700 - y) / 90)
      if (storm) ctx.fillRect(x, y, 1, 6 + d * 10)
      else oval(x + Math.cos(t + d * 45) * 7, y, 0.65 + 1.1 * d, lava ? 2.4 : 1.45, ctx.fillStyle)
    }
    if (storm && b.grid) {
      const pulse = Math.max(0, Math.sin(t * 1.18)) ** 68
      ctx.globalAlpha = 0.07 * pulse
      ctx.fillRect(0, 0, 1600, 700)
    }
  }
  ctx.restore()
}
function holding(t, amount) {
  const drift = Math.sin(t * 0.47),
    v = Math.sin(t * 0.83)
  const u = film ? 1 : 0
  const lift = reduced.matches ? 0 : Math.max(0, 1 - (performance.now() - launched) / 900)
  const approach = 1 - amount
  const x = (pocket.matches ? 409 : 184) + drift * 6 + approach * 108 + u * 123 - 265 * lift ** 2
  const y =
    (pocket.matches ? 159 : film ? 498 : training ? 487 : Math.min(531, Math.max(473, flightFloor + 113))) +
    v * 7 -
    54 * approach +
    65 * lift ** 2
  const w = (pocket.matches ? 217 : film ? 465 : 321) * (s.airframe === 'specter' ? 1.02 : 1)
  airplaneRenderer.draw(
    s.airframe,
    x,
    y,
    w,
    0.89 + drift * 0.13,
    0.18 + 0.11 * v + 0.34 * approach,
    0.068 + 0.036 * Math.sin(t),
    t,
    pocket.matches ? 28 : 68,
    amount,
    0.1,
  )
}
function airfieldLight(now) {
  if (!['home', 'hangar', 'airfield', 'graduated', 'map'].includes(s.screen)) return
  ctx.clearRect(0, 0, 1600, 900)
  const t = reduced.matches ? 0 : now / 1000,
    map = s.screen === 'map'
  ctx.save()
  const sun = ctx.createRadialGradient(890, 113, 3, 890, 113, 450)
  sun.addColorStop(0, '#ffcd8277')
  sun.addColorStop(0.36, '#ff9d4329')
  sun.addColorStop(1, '#ffe77300')
  ctx.fillStyle = sun
  ctx.fillRect(0, 0, 1600, 900)
  if (!map) {
    for (let j = 0; j < 5; j++) {
      const ax = 904 - j * 110 + Math.sin(t * 0.3) * 18
      poly(
        [
          [ax, 10],
          [ax + 18, 10],
          [ax - 420, 900],
          [ax - 600, 900],
        ],
        '#ffcf7b0a',
      )
    }
  }
  for (let j = 1; j < 126; j++) {
    const f = frac(t * 0.07 + noise(j))
    ctx.globalAlpha = Math.sin(f * 3.14) * 0.65
    oval(
      (map ? 1600 : 950) * noise(j * 44) + f * 40,
      100 + noise(j * 7) * 700 - f * 50,
      1 + noise(j),
      1.4,
      '#ffefbb',
    )
  }
  ctx.restore()
}
function comboStamp(kills, t) {
  const last = Math.max(...anim.times.filter((n, j) => n <= t && !anim.log[j].to))
  const pulse = Math.exp(-9 * (t - last))
  const c = kills > 3 ? gold : cream
  ctx.save()
  ctx.translate(806, 138)
  ctx.scale(1 + pulse * 0.14, 1 + pulse * 0.14)
  const title = kills + '×  ' + (kills >= 4 ? 'FIRELINE' : kills === 3 ? 'TRIPLE' : 'DOUBLE')
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = (162 + i * 12) * side
      poly(
        [
          [x, -15 + i * 10],
          [x + side * (80 - i * 21), -15 + i * 10],
          [x + side * 4, -10 + i * 10],
        ],
        c,
      )
    }
  }
  label(title, 0, 0, Math.min(64, 39 + kills * 6), c, 7)
  ctx.restore()
}
