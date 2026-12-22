// Breakwater • 32 bars per mission cue. Each group uses one transport with
// simultaneous starts, independent envelopes and wrap points at the same sample.
// No musical decisions consume game RNG or affect the timing of a move.
let mixer,
  arrangement = '',
  ensemble = null,
  pendingCue = '',
  cueNumber = 0
let boostUntil = 0,
  boostScale = 0,
  lastPlayTime = -100,
  latestSignal = null
const playlists = {
  base: { bpm: 92, bars: 16 },
  chart: { bpm: 100, bars: 16 },
  pass: { bpm: 132, bars: 32, layers: ['Fire', 'Lift'] },
  ash: { bpm: 112, bars: 32, layers: ['Fire', 'Lift'] },
  run: { bpm: 126, bars: 32, layers: ['Fire', 'Lift'] },
  caldera: { bpm: 144, bars: 32, layers: ['Fire', 'Lift'] },
  homecoming: { bpm: 96, bars: 8, once: true },
  smoke: { bpm: 80, bars: 4, once: true },
  rescue: { bpm: 120, bars: 2, once: true },
}
const musicCache = new Map(),
  cuePositions = new Map()
async function bufferFor(name) {
  if (!musicCache.has(name)) {
    const load = async () => {
      const response = await fetch('music/' + name + '.mp3')
      if (!response.ok) throw Error('Could not load ' + name)
      return audioCtx.decodeAudioData(await response.arrayBuffer())
    }
    musicCache.set(
      name,
      load().catch((err) => {
        musicCache.delete(name)
        throw err
      }),
    )
  }
  return musicCache.get(name)
}
function tailGain(node, g, seconds, when = audioCtx.currentTime) {
  node.gain.cancelScheduledValues(when)
  node.gain.setTargetAtTime(g, when, seconds)
}
function retireMusic(now) {
  if (!ensemble) return
  const { label, sec, started, voices, bus } = ensemble
  const song = playlists[label]
  if (!song.once) {
    // Advance to a phrase boundary after a short encounter rather than
    // restarting the same opening under every mission or every shop.
    const bars = Math.max(1, Math.ceil((now - started) / sec))
    cuePositions.set(label, (Math.ceil(bars / 4) * 4) % song.bars)
  }
  tailGain(bus, 0, 0.128, now)
  for (const { src } of Object.values(voices)) src.stop(now + 0.84)
  ensemble = null
}
async function leadIn(label) {
  const request = ++cueNumber,
    song = playlists[label]
  pendingCue = label
  try {
    const keys = ['', ...(song.layers || [])]
    const samples = await Promise.all(keys.map((k) => bufferFor(label + k)))
    if (request !== cueNumber || !mixer) return
    const sec = 240 / song.bpm,
      until = song.bars * sec
    const bar = song.once ? 0 : cuePositions.get(label) || 0
    const c = audioCtx,
      now = c.currentTime,
      start = now + 0.045
    retireMusic(now)
    const bus = c.createGain(),
      voices = {}
    bus.gain.value = 0
    bus.connect(mixer.music)
    ensemble = { label, sec, started: start - bar * sec, bus, voices }
    keys.forEach((k, i) => {
      const src = c.createBufferSource(),
        vol = c.createGain()
      src.buffer = samples[i]
      src.loop = !song.once
      const actual = Math.min(until, src.buffer.duration)
      src.loopEnd = actual
      // MP3 builds can have a few extra padding samples. Keep stems aligned.
      src.playbackRate.value = actual / until
      vol.gain.value = 0
      src.connect(vol).connect(bus)
      voices[k || 'Core'] = { src, vol }
      src.start(start, (bar * actual) / song.bars)
    })
    pendingCue = ''
    const keep = new Set([...keys.map((k) => label + k), 'rescue'])
    for (const k of musicCache.keys()) if (!keep.has(k)) musicCache.delete(k)
    if (song.layers) bufferFor('rescue').catch(() => {})
    conduct(true)
    tailGain(bus, 1, 0.052, start)
  } catch (e) {
    if (request === cueNumber) {
      pendingCue = ''
      retireMusic(audioCtx.currentTime)
    }
    console.warn('Music cue unavailable', label, e)
  }
}
function scoreScene() {
  const battle = s.screen === 'battle'
  const phase =
    modal === 'dispatch'
      ? 'hangar'
      : battle
        ? s.b.t === 'B'
          ? 'boss'
          : !training && (s.hp <= 7 || liveForecast?.loss >= s.hp)
            ? 'danger'
            : 'battle'
        : ['victory', 'defeat'].includes(s.screen)
          ? s.screen
          : ['map', 'market', 'reward', 'signal', 'workshop', 'hangar', 'airfield'].includes(s.screen)
            ? 'map'
            : 'hangar'
  const old = arrangement
  arrangement = phase
  if (!mixer) return
  const flightCue = training ? 'run' : ['run', 'pass', 'ash'][regionFor(s.stage)]
  const label = {
    hangar: 'base',
    map: 'chart',
    battle: flightCue,
    danger: flightCue,
    boss: 'caldera',
    victory: 'homecoming',
    defeat: 'smoke',
  }[phase]
  const during = !!playlists[label].layers
  if (!during) {
    boostScale = boostUntil = 0
    if ((s.screen === 'reward' || s.screen === 'workshop') && ['battle', 'danger', 'boss'].includes(old))
      scoreSignal(1)
  }
  if (during && !['battle', 'danger', 'boss'].includes(old)) {
    lastPlayTime = audioCtx.currentTime
    radioClick()
  }
  if (pendingCue === label) return
  if (ensemble?.label === label) {
    if (pendingCue) {
      cueNumber++
      pendingCue = ''
    }
    conduct()
    return
  }
  leadIn(label)
}
// Timing follows the audio clock, so background suspension also freezes fades.
function conduct(first = false) {
  if (!ensemble || document.hidden) return
  const { label, voices, sec, started } = ensemble,
    t = audioCtx.currentTime
  function set(k, x, tau) {
    const ch = voices[k]
    if (!ch) return
    if (first) ch.vol.gain.value = x
    else if (ch.last == null || Math.abs(x - ch.last) > 0.009) tailGain(ch.vol, x, tau)
    ch.last = x
  }
  if (!voices.Fire) {
    set(
      'Core',
      s.screen === 'signal'
        ? 0.53
        : s.screen === 'reward' || s.screen === 'workshop'
          ? 0.47
          : label === 'chart'
            ? 0.67
            : 0.79,
      0.25,
    )
    return
  }
  if (s.screen !== 'battle' || !s.b) return
  const fire = !!fireTurn
  const boss = label === 'caldera'
  const danger = arrangement === 'danger' || liveForecast?.loss >= s.hp
  const attack = boostScale * Math.min(1, Math.max(0, (boostUntil - t) / 1.95))
  const pressure = Math.min(1, (liveForecast?.loss || 0) / 12)
  const think = Math.min(1, Math.max(0, (t - lastPlayTime - 7) / 6))
  const flight = training ? 0.58 : modal ? 0.52 : 1
  // The broad melody has its own eight-bar phrases. Linger for a few beats
  // after a sweep and leave rests when reading the board.
  const bar = Math.floor(Math.max(0, t - started) / sec)
  const theme = bar % 16 >= 8 ? 0.46 : 0.18
  const focus = fire ? 1 : 1 - 0.32 * think
  set('Core', (0.74 + (boss ? 0.07 : 0)) * focus * flight, 0.3)
  set(
    'Fire',
    (fire
      ? fireTurn.out.loss > 0
        ? 1.06
        : 0.55
      : danger
        ? 0.88
        : (boss ? 0.31 : 0.07) + 0.43 * pressure) *
      focus *
      flight,
    fire ? 0.086 : 0.35,
  )
  set(
    'Lift',
    Math.min(1.09, (theme + (boss ? 0.18 : 0.04)) * focus + 0.82 * attack) * (fire ? 0.47 : 1) * flight,
    0.18,
  )
}
function scorePlay(outcome) {
  if (!mixer) return
  const t = audioCtx.currentTime
  lastPlayTime = t
  const lift = Math.max(outcome.chain / 3, outcome.points / 18, outcome.signals.length / 4)
  if (lift > 0.18) {
    boostScale = Math.min(1, Math.max(t < boostUntil ? boostScale * 0.84 : 0, lift))
    boostUntil = t + 2.4 + boostScale * 3.3
  }
  conduct()
}
async function scoreSignal(level) {
  if (!mixer || muted || document.hidden) return
  const c = audioCtx,
    t = c.currentTime
  const sample = await bufferFor('rescue').catch(() => null)
  if (!sample || muted || c.currentTime - t > 0.45 || !['reward', 'workshop', 'map'].includes(s.screen))
    return
  if (latestSignal) latestSignal.stop()
  const src = c.createBufferSource(),
    bus = c.createGain()
  src.buffer = sample
  bus.gain.value = 0.88 * level
  src.connect(bus).connect(mixer.music)
  src.start()
  latestSignal = src
  src.onended = () => {
    if (latestSignal === src) latestSignal = null
  }
}
const midiHz = (n) => 440 * 2 ** ((n - 69) / 12)
function bootAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended' && !document.hidden) audioCtx.resume().catch(() => {})
    return
  }
  try {
    const c = (audioCtx = new AudioContext({ latencyHint: 'interactive' }))
    const gain = (level, dst) => {
      const g = c.createGain()
      g.gain.value = level
      if (dst) g.connect(dst)
      return g
    }
    const compressor = c.createDynamicsCompressor()
    compressor.threshold.value = -14
    compressor.knee.value = 10
    compressor.ratio.value = 5
    compressor.attack.value = 0.006
    compressor.release.value = 0.24
    master = gain(0, c.destination)
    compressor.connect(master)
    const music = gain(0, compressor),
      fx = gain(0, compressor)
    const noise = c.createBuffer(1, 2 * c.sampleRate, c.sampleRate),
      d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const wave = (amps) => c.createPeriodicWave(new Float32Array(amps.length), Float32Array.from(amps))
    const waves = {
      felt: wave([0, 1, 0.33, 0.1, 0.06, 0.025]),
      bell: wave([0, 1, 0.08, 0.01, 0.17, 0.04, 0.01, 0.02]),
      reed: wave([0, 1, 0.26, 0.25, 0.09, 0.06, 0.04]),
      bass: wave([0, 1, 0.31, 0.13, 0.06]),
    }
    mixer = { music, fx, noise, waves }
    syncMix()
    scoreScene()
    setInterval(conduct, 110)
  } catch {
    audioCtx = null
  }
}
function mix() {
  return mixer.fx
}
function syncMix() {
  if (!mixer) return
  const t = audioCtx.currentTime
  for (const [node, level] of [
    [master, muted || document.hidden ? 0 : 0.88],
    [mixer.music, mixSettings.music / 100],
    [mixer.fx, mixSettings.effects / 100],
  ]) {
    node.gain.cancelScheduledValues(t)
    node.gain.setTargetAtTime(level, t, 0.016)
  }
}
document.addEventListener('visibilitychange', () => {
  if (!audioCtx) return
  syncMix()
  if (document.hidden) audioCtx.suspend().catch(() => {})
  else {
    audioCtx.resume().catch(() => {})
    scoreScene()
  }
})
for (const kind of ['pointerdown', 'keydown']) document.addEventListener(kind, bootAudio, { capture: true })
function tone(
  hz,
  start,
  length,
  level,
  kind = 'felt',
  pan = 0,
  attack = 0.012,
  destination = mixer.fx,
  endHz,
) {
  const c = audioCtx,
    node = c.createOscillator(),
    env = c.createGain(),
    p = c.createStereoPanner()
  if (mixer.waves[kind]) node.setPeriodicWave(mixer.waves[kind])
  else node.type = kind
  node.frequency.setValueAtTime(hz, start)
  if (endHz) node.frequency.exponentialRampToValueAtTime(endHz, start + length * 0.88)
  env.gain.setValueAtTime(0.00001, start)
  env.gain.linearRampToValueAtTime(level, start + attack)
  env.gain.exponentialRampToValueAtTime(0.00001, start + length)
  p.pan.value = pan
  node.connect(env).connect(p).connect(destination)
  node.start(start)
  node.stop(start + length + 0.01)
}
function rushSound(start, len, hz, end, level, pan = 0, bus = mixer.fx, q = 0.63) {
  const c = audioCtx,
    src = c.createBufferSource(),
    filter = c.createBiquadFilter(),
    env = c.createGain(),
    p = c.createStereoPanner()
  src.buffer = mixer.noise
  src.loop = true
  filter.type = 'bandpass'
  filter.Q.value = q
  filter.frequency.setValueAtTime(hz, start)
  filter.frequency.exponentialRampToValueAtTime(end, start + len)
  env.gain.setValueAtTime(0, start)
  env.gain.linearRampToValueAtTime(level, start + len * 0.31)
  env.gain.exponentialRampToValueAtTime(0.00001, start + len)
  p.pan.value = pan
  src.connect(filter).connect(env).connect(p).connect(bus)
  src.start(start, Math.random())
  src.stop(start + len)
}
function sound(n = 0, duration = 0.18, wait = 0) {
  if (!mixer || muted || document.hidden) return
  const t = audioCtx.currentTime + wait
  if (duration < 0.11) {
    tone(340, t, 0.083, 0.073, 'felt', 0.04, 0.003, mixer.fx, 175)
    rushSound(t, 0.047, 2450, 970, 0.07)
  } else {
    // Keep card chimes in the dispatch theme's open fifth and minor third.
    const step =
      n >= 0 && s.screen === 'battle'
        ? [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24].reduce(
            (a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a),
            0,
          )
        : n
    const hz = midiHz(62 + step)
    tone(hz, t, duration * 1.52, 0.081, n >= 12 ? 'bell' : 'felt', 0.06, 0.009, mixer.fx)
    if (n >= 0 && duration > 0.23)
      tone(hz * 0.501, t, duration * 1.8, 0.049, 'sine', -0.11, 0.013, mixer.fx)
    if (n < -9) rushSound(t, duration, 650, 230, 0.15)
  }
}
function radioClick() {
  if (!mixer || muted) return
  const t = audioCtx.currentTime
  rushSound(t, 0.18, 1930, 1320, 0.071, 0.35, mixer.fx, 3.1)
  tone(1140, t + 0.068, 0.093, 0.039, 'sine', 0.35, 0.006, mixer.fx)
  tone(913, t + 0.154, 0.137, 0.032, 'sine', 0.35, 0.008, mixer.fx)
}
function water() {
  if (!mixer || muted) return
  const c = audioCtx,
    t = c.currentTime,
    pan = c.createStereoPanner(),
    bus = c.createGain()
  const [hz, engines, blade] = {
    kestrel: [98, 2, 3],
    swift: [147, 1, 4],
    atlas: [65.41, 4, 3],
    specter: [196, 2, 2],
  }[s.airframe]
  const side = anim.path[0] > anim.path.at(-1) ? 1 : -1
  const length = anim.duration / anim.rate / 1000
  pan.pan.setValueAtTime(side * 0.85, t)
  pan.pan.linearRampToValueAtTime(-side * 0.85, t + length)
  bus.connect(pan).connect(mixer.fx)
  for (let i = 0; i < engines; i++) {
    const f = hz * (1 + 0.008 * i)
    tone(f * 1.19, t, length, 0.16 / Math.sqrt(engines), 'bass', 0, 0.21, bus, 0.78 * f)
    tone(f * blade, t + 0.015, length * 0.91, 0.052 / engines, 'sine', 0, 0.19, bus, 0.78 * f * blade)
  }
  rushSound(t, length * 0.86, 320, 1250, 0.14, 0, bus)
  const hits = anim.times.filter((_, k) => !anim.log[k].to)
  if (!anim.scout) rushSound(t + 0.11, length, 640, 3220, 0.24, 0, bus)
  for (const sec of hits.slice(0, 7))
    rushSound(t + sec / anim.rate, 0.29, 880, 5240, 0.11, (Math.random() - 0.5) * 0.9)
}
function mixPanel() {
  modal = 'settings'
  const slider = (k, name) =>
    '<label>' +
    name +
    '<input type="range" min="0" max="100" data-level="' +
    k +
    '" value="' +
    mixSettings[k] +
    '"><output>' +
    mixSettings[k] +
    '</output></label>'
  $('modal').innerHTML = wrap(
    '<strong>FIRELINE</strong><h2>Sound & display</h2><div class="mixing">' +
      slider('music', 'Music') +
      slider('effects', 'Effects') +
      '</div>' +
      btn(muted ? 'Unmute all' : 'Mute all', 'toggleMix') +
      btn('Render rate · ' + (mixSettings.economy ? 'Economy' : 'Full'), 'lite') +
      btn('Aircraft · ' + (mixSettings.simple3d ? 'Software' : 'Auto'), 'geometry') +
      '<small>Motion follows your system preference. Audio pauses in the background.</small>' +
      btn('Done', 'close', 'good'),
    640,
  )
}
document.addEventListener('input', (e) => {
  const k = e.target.dataset.level
  if (!k) return
  mixSettings[k] = Number(e.target.value)
  e.target.nextElementSibling.value = e.target.value
  syncMix()
  save()
})
