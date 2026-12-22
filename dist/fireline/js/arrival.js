// Opening titles and return flight. The campaign is filed once in chart().
// Keep the closing sequence independent of game logic and its random stream.
function titleScreen(done) {
  const last = book.rows[0]
  return `<section class="arrivals">
    <div class="titleType">
      <h1>FIRELINE</h1><div class="colors"></div>
      ${done ? '<h2>Flight school complete</h2>' : ''}
      <nav>
      ${parked ? btn('Continue', 'campaign', 'flyNow') : ''}
      ${!done || !parked ? btn('New game', parked ? 'restart' : 'campaign', parked ? '' : 'flyNow') : ''}
      ${btn('Flight school', 'school')}
      ${!parked || !done ? btn('Daily challenge', 'daily') + btn('History', 'log') : ''}
      ${btn('Settings', 'mix')}
      </nav>
      ${!done && last && !parked ? btn('Last game &nbsp; / &nbsp; ' + last.result + ' &nbsp; · &nbsp; ' + aircraft[last.airframe].name, 'lastFlight', 'previous') : ''}
    </div><a class="backChannels" href="/">‹ &nbsp;Game channels</a><div class="titleEdition">V14</div>
  </section>`
}
let curtain = null
function closingFlight(win) {
  const q = s.stats,
    model = planeOf(s)
  const cards = [
    [
      win ? 'Mission complete' : 'Flight ended',
      win ? 'All clear.' : 'The line broke.',
      win
        ? 'The Narrows, the Divide and Ashfall Strait are safe.'
        : 'Over ' + s.b.name + ' · Turn ' + s.b.turn,
      win
        ? [tally(q.rescues, 'rescue'), tally(q.clears, 'fire') + ' put out', s.hp + ' health left'].join(
            ' &nbsp; · &nbsp; ',
          )
        : debrief(),
    ],
    [
      'Flight record',
      q.record + ' intensity',
      'Removed in your best turn',
      esc(q.story || 'No drops recorded'),
    ],
    [
      'Flight crew',
      'Wild Coast',
      'Aircraft &nbsp; / &nbsp; ' + model.name + ' ' + model.number,
      'June Bell · Kit Park · Fern Walsh<br>Rafe Costa · Len Ward · Sol Pike',
    ],
    [
      'FIRELINE &nbsp; / &nbsp; Wild Coast',
      'Thank you for flying.',
      'Game design, art & music &nbsp; / &nbsp; Codex with OpenAI tools',
      'With special thanks to our pilots and to Emeline.<br>Orchestral samples · Versilian Studios<br>Type · Barlow Project Authors',
    ],
  ]
  const length = win ? 21 : 12
  if (!curtain || curtain.run !== s)
    curtain = { run: s, t: 0, last: performance.now(), length, hold: false, page: -1 }
  return `<section class="homeward ${win ? '' : 'loss'}">
 <div class="service">${icon('trees')} FIRELINE <i></i> ${model.name} · ${esc(String(s.seed))}</div>
 <div id="roll">${cards
   .slice(0, win ? 4 : 2)
   .map(
     ([tag, title, sub, detail], j) =>
       `<article ${j ? 'hidden' : ''}><span>${tag}</span><h1>${title}</h1><h3>${sub}</h3><div>${detail}</div></article>`,
   )
   .join('')}</div>
 <footer><div><strong>${scoreFor(s)} points</strong> · ${tally(q.battles, 'mission')}</div><div class="row">${btn('Pause', 'pauseRoll')}${btn('Flight record', 'lastFlight')}${btn('Retry seed', 'retry')}${btn('Home', 'home', 'good')}</div></footer>
 <div class="rollBar"></div></section>`
}
function stepCredits(now) {
  const f = curtain
  if (!f || f.run !== s || !$('roll')) return
  const dt = Math.max(0, Math.min(0.12, (now - f.last) / 1000))
  f.last = now
  if (!f.hold) f.t += dt
  const win = s.screen === 'victory',
    r = f.t / f.length,
    n = Math.floor(r * (win ? 4 : 2))
  if (r >= 1) {
    returnHome()
    return
  }
  if (n !== f.page) {
    f.page = n
    Array.from($('roll').children).forEach((el, i) => (el.hidden = i !== n))
  }
  document.querySelector('.rollBar').style.transform = 'scaleX(' + r + ')'
  const t = reduced.matches ? 0 : f.t
  ctx.clearRect(0, 0, 1600, 900)
  ocean(t, win ? 'snow' : 'lava', win ? 'dawnSea' : 'lavaSea')
  const x = win ? 377 : 1110
  const phase = reduced.matches ? 0.35 : r
  const yaw = -1.87 + Math.sin(phase * 5) * 0.4
  const w = 560 - 335 * phase
  const xx = x + 155 * Math.cos(phase * 4),
    yy = 572 - 340 * phase + 12 * Math.sin(t * 0.85)
  airplaneRenderer.draw(s.airframe, xx, yy, w, yaw, 0.34, Math.sin(phase * 5) * 0.36, t, 128)
}
function returnHome() {
  curtain = null
  s = { screen: 'home' }
  training = parked = null
  activity = []
  schoolPark = []
  hide()
  resetSelection()
  render()
}
function arrivalAction(a) {
  if (a === 'title') {
    parked = s
    schoolPark = activity
    s = { screen: 'home' }
    activity = []
    hide()
    resetSelection()
    render()
    return true
  }
  if (a === 'lastFlight') {
    openLog(0, 0)
    return true
  }
  if (!curtain || s !== curtain.run) return false
  if (a === 'home') {
    returnHome()
    return true
  }
  if (a === 'pauseRoll') {
    curtain.hold = !curtain.hold
    document.querySelector('[data-a="pauseRoll"]').textContent = curtain.hold ? 'Resume' : 'Pause'
    return true
  }
  return false
}
