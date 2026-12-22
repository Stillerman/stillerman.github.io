// The rules, preview, route, saves and animation clock are the desktop game's.
// Phone UI is in CSS pixels. Only the painted scene has a virtual coordinate system.
const pocket = matchMedia(
  '(max-width:740px), (pointer:coarse) and (max-width:1366px), (orientation:portrait) and (max-width:1024px)',
)
const rootEl = document.documentElement
const boardSizer = new ResizeObserver(fitIsland)
const touchSheet = $('touchSheet')

function mobileResize() {
  const active = pocket.matches
  rootEl.classList.toggle('phone', active)
  if (active) {
    $('stage').style.transform = 'none'
    requestAnimationFrame(fitIsland)
  } else {
    resetIsland()
  }
  return active
}
pocket.addEventListener('change', () => {
  resize()
  if (!busy) render()
})
function resetIsland() {
  for (const node of [canvas, $('world')])
    for (const k of ['left', 'top', 'width', 'height']) node.style.removeProperty(k)
}
function fitIsland() {
  if (!pocket.matches) return
  const windowEl = $('isleWindow')
  const map = document.querySelector('.mapWindow')
  if (map)
    map.firstChild.style.transform =
      'translate(-50%,-50%) scale(' + Math.min(map.clientHeight / 870, map.clientWidth / 810) + ')'
  if (!windowEl) {
    resetIsland()
    return
  }
  const area = windowEl.getBoundingClientRect(),
    stage = $('stage').getBoundingClientRect()
  const scale = Math.min(area.width / 1050, area.height / 545)
  if (!scale) return
  for (const el of [canvas, $('world')]) {
    el.style.left = area.left - stage.left + area.width / 2 - 808 * scale + 'px'
    // Keep the horizon flush with the mission bar on long phone screens.
    el.style.top = area.top - stage.top + Math.min(0, area.height / 2 - 349 * scale) + 'px'
    el.style.width = 1600 * scale + 'px'
    el.style.height = 900 * scale + 'px'
  }
  // The fire turn has its own input lock and ticker, outside #ui.
  const guide = $('guide').getBoundingClientRect()
  const stageEl = $('stage')
  for (const [k, v] of Object.entries({
    x: guide.left - stage.left,
    y: guide.top - stage.top,
    w: guide.width,
    h: guide.height,
  }))
    stageEl.style.setProperty('--guide-' + k, v + 'px')
}
function mountTouchUI() {
  boardSizer.disconnect()
  resetIsland()
  const ui = $('ui')
  ui.scrollTop = 0
  const mast = ui.querySelector('header')
  if (mast) {
    mast.querySelector('[data-a=menu]').setAttribute('aria-label', 'Game menu')
    mast.querySelector('.stat:first-child').innerHTML =
      s.screen === 'battle'
        ? esc(s.b.name) + ' <i></i> T' + s.b.turn
        : s.screen === 'map'
          ? 'Route · ' + (s.stage + 2) + '/22'
          : 'Stop ' + (s.stage + 1)
    const deck = mast.querySelector('[data-a=deck]')
    deck.textContent = 'Deck ' + s.deck.length
  }
  if (s.screen === 'map') {
    const chart = document.createElement('div')
    chart.className = 'touchRoute'
    chart.append(...ui.querySelectorAll(':scope > svg,:scope > .node'))
    const box = document.createElement('div')
    box.className = 'mapWindow'
    box.append(chart)
    mast.after(box)
    boardSizer.observe(box)
    const scout = ui.querySelector('.right')
    if (training) {
      scout.insertAdjacentHTML(
        'beforeend',
        Array.from(chart.querySelectorAll('button.next'), (n) => btn(n.title, n.dataset.a)).join(''),
      )
    } else {
      scout.querySelector(':scope>p.small:last-child')?.remove()
      if (scout.querySelector('[data-scout]')) {
        scout.querySelector('p').textContent =
          'Tap a fire mission to preview the island. Hearts show damage if you skip turn one.'
      }
      const boss = ui.querySelector('.landfall')
      if (boss) ui.append(boss)
    }
    return
  }
  if (s.screen !== 'battle') return
  ui.insertAdjacentHTML(
    'beforeend',
    '<button id="brief" data-touch="mission"></button><div id="isleWindow"></div><div id="controlBar"></div>',
  )
  $('controlBar').append($('energy'), $('piles'), $('end'))
  $('piles').querySelector('.back').innerHTML = 'Draw ' + s.b.draw.length
  $('piles').querySelector('.btn').textContent = 'Discard ' + s.b.discard.length
  $('hand').classList.toggle('swipe', s.b.hand.length > 5)
  boardSizer.observe($('isleWindow'))
  boardSizer.observe($('guide'))
  fitIsland()
}
function touchGuide() {
  const g = $('guide'),
    b = s.b,
    c = b.hand[selected],
    lesson = training && coach()
  const play = g.querySelector('[data-a=play]'),
    rev = g.querySelector('[data-a=reverse]')
  const f = preview?.forecast || liveForecast,
    won = preview && preview.s.screen !== 'battle'
  const goal = lesson
    ? 'Lesson ' + (training.step < 5 ? 1 : training.step < 8 ? 2 : 3)
    : b.mission === 'rescue'
      ? 'Rescue ' + b.rescued + '/2'
      : b.mission === 'watch'
        ? 'Watch ' + b.turn + '/' + b.waves
        : b.secondFront
          ? 'Two fronts'
          : 'Clear all fires'
  const risk = won ? 'Mission won' : f.loss ? lossText(f.loss) + ' ♥ at end' : 'Safe at end'
  $('brief').innerHTML =
    '<span>' +
    goal +
    (canHaul(s) ? ' · Haul' : s.race != null ? ' · Race' : '') +
    ' ＋</span><span class="' +
    (f.loss ? 'coral' : 'mint') +
    '">' +
    (preview && !won ? 'Plan · ' : '') +
    risk +
    '</span>'
  let heading = lesson ? lesson.ask : g.querySelector('h3')?.textContent || 'Choose a card'
  const ready = heading === 'Choose a card'
  let body = lesson
    ? lesson.body
    : c
      ? handDescription(c, c.endsWith('+') ? info(c).plus : info(c).text)
      : ready && b.mission === 'rescue' && !s.stage
        ? 'Reach both tents with 3+ power or clear all fires. Tap a tile for details.'
        : g.querySelector('p')?.textContent || objective(b)
  if (c && !lesson) {
    const name = info(c).name + (c.endsWith('+') ? '+' : '')
    heading =
      name +
      ' · ' +
      (preview
        ? won
          ? 'Win'
          : preview.chain
            ? tally(preview.chain, 'clear')
            : preview.points
              ? '−' + preview.points + ' fire'
              : 'Preview'
        : info(c).aim === 'line'
          ? 'Tap an arrow'
          : key(c) === 'cross'
            ? 'Tap a tile'
            : 'Tap a fire')
    if (preview) {
      const result = [
        ...new Set(
          preview.events
            .filter(
              (e) => e.kind !== 'miss' || !preview.events.some((x) => x.kind === 'save' && x.i === e.i),
            )
            .map(eventText)
            .filter(Boolean),
        ),
      ]
      if (preview.s.b.echo > b.echo) result.push('Next attack ×' + (preview.s.b.echo + 1))
      if (reserve(preview.s.b) > reserve(b)) result.push('Next sweep +' + reserve(preview.s.b))
      const draws = preview.entries.reduce((sum, e) => sum + (e.count || 0), 0)
      const terms = [
        preview.passes?.length ? 'Power ' + preview.passes[0].start : null,
        ...result,
        draws ? 'Draw ' + draws : null,
        preview.s.hp !== s.hp ? '♥ ' + s.hp + ' → ' + preview.s.hp : null,
        preview.s.b.energy + ' energy left',
      ].filter(Boolean)
      body = (info(c).aim === 'self' ? body + ' ' : '') + terms.join(' · ')
    }
  }
  if (ready && b.hand.length > 5 && !lesson && !c) heading = b.hand.length + ' cards · Swipe to browse'
  const status = [
    b.echo ? 'Attack ×' + (1 + b.echo) : '',
    reserve(b) ? 'Next sweep +' + reserve(b) : '',
    b.boost ? 'Sweeps +' + b.boost : '',
    b.keep ? 'Keep hand' : '',
  ].filter(Boolean)
  if (status.length && !c && !lesson)
    body = '<span class="mint">' + status.join(' · ') + '</span> · ' + body
  g.innerHTML =
    '<div class="advice"><button data-touch="detail"><strong>' +
    heading +
    '  ⓘ</strong></button><div>' +
    body +
    '</div></div><div class="actions"></div>'
  const actions = g.lastElementChild
  if (c) {
    actions.insertAdjacentHTML(
      'beforeend',
      '<button aria-label="Cancel card" data-a="cancel">×</button>',
    )
    if (rev) {
      rev.textContent = rev.disabled ? 'Blocked' : '⇄ Reverse'
      actions.append(rev)
    }
    if (play) actions.append(play)
  }
}
function touchAim(x, y, c) {
  const options = aims(s, c)
  const line = info(c).aim === 'line'
  if (!line) {
    const label = findHit(x, y, s.b, s.b)
    if (label && options.includes(label.i) && !['port', 'link', 'spread'].includes(label.name))
      return label.i
  }
  let closest,
    dist = line ? 52 : 58
  for (const a of options) {
    const [u, v] = line ? port(a) : xy(a)
    const d = Math.hypot(x - u, y - v)
    if (d < dist) {
      dist = d
      closest = a
    }
  }
  return closest
}
function tapBoard(e) {
  const r = canvas.getBoundingClientRect()
  const x = ((e.clientX - r.left) * 1600) / r.width,
    y = ((e.clientY - r.top) * 900) / r.height
  if (selected >= 0) return aimAt(x, y)
  const hit = findHit(x, y, s.b, s.b)
  if (!hit || hit.name === 'port') return
  const txt = explain(hit, s.b, s.b)
  if (txt)
    details('<small>' + esc(txt[2]) + '</small><h2>' + esc(txt[0]) + '</h2><p>' + esc(txt[1]) + '</p>')
}
function details(html) {
  closePart()
  touchSheet.innerHTML = '<button class="btn done" data-touch="done">Done</button>' + html
  touchSheet.showModal()
  touchSheet.scrollTop = 0
}
function inspectTouchCard(c, hand = true) {
  const why = hand && reason(s, c)
  details((why ? '<p class="gold">' + why + '</p>' : '') + explainCard(c, hand))
}
function seeMission() {
  const race = s.race != null ? '<p>Race · Win by turn 2 for 95 coins.</p>' : ''
  details(
    '<h2>' +
      esc(s.b.name) +
      '</h2>' +
      mission(s.b) +
      '<hr>' +
      forecastPanel(s.b, liveForecast, false) +
      frontPanel(s.b) +
      cargoPanel(s.b) +
      race +
      activeState(s.b) +
      btn('Threats & terrain', 'intents') +
      btn('Fleet', 'fleet') +
      btn('Deck', 'deck') +
      btn('Draw ' + s.b.draw.length, 'draw') +
      btn('Discard ' + s.b.discard.length, 'discard'),
  )
}
document.addEventListener(
  'click',
  (e) => {
    if (!pocket.matches) return
    const el = e.target.closest('[data-touch]')
    if (touchSheet.open) {
      const actionBtn = e.target.closest('[data-a]')
      if (actionBtn) {
        touchSheet.close()
        return
      }
      if (el || e.target === touchSheet) touchSheet.close()
      e.stopImmediatePropagation()
      return
    }
    if (busy || film) return
    // A touch has no hover state. Scout on first tap, then commit explicitly.
    const route = e.target.closest('[data-a^="go "]')
    if (route && s.screen === 'map' && !training && !modal) {
      const lane = route.dataset.a.split(' ')[1]
      const stop = document.querySelector('.scout[data-scout="' + lane + '"]')
      if (stop) {
        const q = structuredClone(s)
        enter(q, Number(lane))
        e.stopImmediatePropagation()
        details(
          '<small>Starting layout</small><h2>' +
            esc(q.b.name) +
            '</h2>' +
            scoutingChart(q.b) +
            '<p>' +
            stop.querySelector('.small').innerHTML +
            '</p>' +
            btn('Fly here', route.dataset.a, 'primary'),
        )
        return
      }
    }
    const part = e.target.closest('[data-part]')
    if (part && !modal) {
      e.stopImmediatePropagation()
      readPart(part.dataset.part)
      details($('readback').innerHTML.replace(/<small>.*?<\/small>/, ''))
      return
    }
    const word = e.target.closest('[data-word]')
    if (word && !word.closest('[data-a],label')) {
      e.stopImmediatePropagation()
      const [name, txt] = word.dataset.word.split('|')
      details('<h2>' + esc(name) + '</h2><p>' + esc(txt) + '</p>')
      return
    }
    const cardNode = e.target.closest('[data-code]:not([data-a])')
    if (cardNode) {
      e.stopImmediatePropagation()
      inspectTouchCard(cardNode.dataset.code, false)
      return
    }
    if (!el) return
    e.stopImmediatePropagation()
    if (el.dataset.touch === 'mission') seeMission()
    if (el.dataset.touch === 'detail') {
      const c = s.b.hand[selected]
      if (!c) return training ? details($('lesson').innerHTML) : seeMission()
      const plan = preview
        ? '<h3>Preview</h3>' +
          cleanPreview(c, s.b, preview).replace(/<button[\s\S]*?<\/button>/g, '') +
          '<hr>'
        : ''
      details(plan + explainCard(c, true))
    }
  },
  true,
)
document.addEventListener(
  'keydown',
  (e) => {
    if (touchSheet.open) e.stopImmediatePropagation()
  },
  true,
)
