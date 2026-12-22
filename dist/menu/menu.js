const channels = document.querySelector('.channels')
const tile = document.querySelector('.channel')
const panel = document.querySelector('#preview')
const soundToggle = document.querySelector('.sound')
const startGame = document.querySelector('#start')
while (channels.children.length < 12) {
  const slot = document.createElement('div')
  slot.className = 'empty'
  slot.setAttribute('aria-hidden', 'true')
  channels.append(slot)
}
function clock() {
  const now = new Date()
  const hours = now.getHours()
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const t = document.querySelector('#time')
  t.dateTime = now.toTimeString().slice(0, 5)
  t.innerHTML =
    (hours % 12 || 12) + '<i>:</i>' + minutes + '<small>' + (hours >= 12 ? 'PM' : 'AM') + '</small>'
  document.querySelector('#date').textContent = now
    .toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' })
    .replace(',', '   ')
  setTimeout(clock, 60020 - now.getSeconds() * 1000 - now.getMilliseconds())
}
clock()

let context
let sound = true
try {
  sound = localStorage.getItem('js-menu-sounds') !== 'off'
} catch {}
function showSetting() {
  soundToggle.setAttribute('aria-pressed', String(sound))
  soundToggle.title = sound ? 'Mute menu sounds' : 'Enable menu sounds'
}
showSetting()
function tones(...notes) {
  if (!sound || !window.AudioContext) return
  try {
    if (!context) context = new AudioContext()
    if (context.state === 'suspended') context.resume().catch(() => {})
    notes.forEach((note, i) => {
      const wave = context.createOscillator(),
        env = context.createGain()
      const t = context.currentTime + i * 0.071
      wave.frequency.value = note
      env.gain.setValueAtTime(0, t)
      env.gain.linearRampToValueAtTime(0.056, t + 0.009)
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
      wave.connect(env).connect(context.destination)
      wave.start(t)
      wave.stop(t + 0.32)
    })
  } catch {}
}
soundToggle.addEventListener('click', () => {
  sound = !sound
  try {
    localStorage.setItem('js-menu-sounds', sound ? 'on' : 'off')
  } catch {}
  showSetting()
  tones(659, 988)
})
let touchLaunch = false
tile.addEventListener('pointerdown', (e) => {
  touchLaunch = e.pointerType === 'touch'
})
tile.addEventListener('click', (e) => {
  if (touchLaunch || matchMedia('(hover:none), (pointer:coarse), (max-width:740px)').matches) return
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !panel.showModal) return
  e.preventDefault()
  tones(440, 659, 880)
  panel.showModal()
  startGame.focus({ preventScroll: true })
})
document.querySelector('#close').addEventListener('click', () => panel.close())
panel.addEventListener('click', (e) => {
  if (e.target !== panel) return
  const r = panel.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    panel.close()
})
panel.addEventListener('close', () => {
  tones(659, 440)
  tile.focus({ preventScroll: true })
})
startGame.addEventListener('click', () => tones(587, 880, 1175))
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const dir = e.key
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(dir)) return
  e.preventDefault()
  if (panel.open) {
    ;(dir === 'ArrowLeft' || dir === 'ArrowUp' ? document.querySelector('#close') : startGame).focus()
  } else {
    const profile = document.querySelector('.profile')
    if (dir === 'ArrowUp' || ![profile, soundToggle, tile].includes(document.activeElement)) tile.focus()
    else (dir === 'ArrowRight' ? soundToggle : profile).focus()
  }
})
