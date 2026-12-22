// Flight school uses the same play, preview, forecast and reward functions as a run.
// Park the entire campaign, including its RNG, while a lesson is active.
let training = null,
  parked = null
function freshRun() {
  let run
  for (let k = 0; k < 96; k++) {
    run = sortie(() => newRun(randomSeed()))
    if (!run.b.variant && !['loop', 'glide'].includes(run.b.hand[4])) break
  }
  return run
}
function welcome(done = false) {
  return titleScreen(done)
}
function flightSchool() {
  if (!training && !['home', 'graduated'].includes(s.screen)) parked = s
  if (!training && !['home', 'graduated'].includes(s.screen)) schoolPark = activity
  activity = []
  training = { step: 0 }
  activity = []
  s = newRun('SCHOOL')
  s.gear = []
  const b = s.b
  Object.assign(b, {
    name: 'First flight',
    mission: 'fire',
    camps: [],
    lakes: [],
    water: [],
    oil: [18],
    hand: ['low', 'foam', 'spot', 'lift', 'bank'],
    draw: ['spot', 'foam', 'low', 'bank', 'lift'],
    intents: [
      { i: 10, j: 5, type: 'spread', n: 1 },
      { i: 11, j: 11, type: 'grow', n: 1 },
      { i: 12, j: 12, type: 'attack', n: 1 },
      { i: 18, j: 18, type: 'attack', n: 1 },
      { i: 23, j: 23, type: 'attack', n: 1 },
    ],
  })
  b.smoke = 0
  b.fire.fill(0)
  for (let [i, n] of [
    [10, 1],
    [11, 2],
    [12, 3],
    [18, 4],
    [23, 2],
  ])
    b.fire[i] = n
  s.deck = [...b.hand, ...b.draw]
}
function rescueLesson() {
  activity = []
  s = newRun('SCHOOL')
  s.gear = []
  let b = s.b
  Object.assign(b, {
    name: 'Lake rescue',
    scene: 'snow',
    water: [10],
    lakes: [10],
    camps: [14, 20],
    oil: [12],
    hand: ['spot', 'bank', 'low', 'lift', 'spot'],
    draw: ['wind', 'spot', 'lift', 'low', 'foam'],
  })
  s.route[0][1].name = b.name
  b.smoke = 0
  b.fire.fill(0)
  for (let [i, n] of [
    [11, 3],
    [12, 4],
    [13, 2],
    [24, 3],
    [23, 2],
    [22, 3],
    [5, 2],
  ])
    b.fire[i] = n
  b.intents = ids
    .filter((i) => b.fire[i])
    .map((i) => ({ i, j: i, type: i === 12 ? 'attack' : 'grow', n: 1 }))
  s.deck = [...b.hand, ...b.draw]
}
function towerLesson(lane) {
  activity = []
  enter(s, lane)
  let b = s.b
  Object.assign(b, {
    name: 'Tower drill',
    waves: 1,
    tower: 12,
    water: [],
    lakes: [],
    oil: [],
    rail: -1,
    hand: ['low', 'spot', 'foam', 'lift', 'spot', 'bank'],
    draw: ['low', 'spot', 'lift', 'foam', ...s.deck.slice(10)],
    intents: [
      { i: 6, j: 6, type: 'grow', n: 1 },
      ...[7, 11].map((i) => ({ i, j: i, type: 'strike', link: 6, n: 1 })),
    ],
  })
  b.smoke = 0
  b.fire.fill(0)
  b.ice.fill(0)
  for (let i of [6, 7, 11]) b.fire[i] = 4
  s.deck = [...b.hand, ...b.draw]
}
// At the last drill, allow any card that protects both links in one play.
const lessons = [
  [
    'low',
    2,
    'Read the line',
    'Power is how much you subtract from each fire. Start at 1. Each fire you put out adds 1 for the rest of the pass.',
    'Pick Low Pass.',
  ],
  [
    'foam',
    18,
    'Seal the oil',
    'A partial hit on oil spills a new fire. Freeze the oil to stop the spill and block damage.',
    'Pick Foam.',
  ],
  [
    'spot',
    23,
    'Protect the region',
    'Orange hearts cost health at turn end. You have 1 energy left. Spot Drop hits one fire for 2.',
    'Pick Spot Drop.',
  ],
  [
    null,
    null,
    'Refresh your hand',
    'End turn resolves threats and discards unused cards. Then you draw 5 and refill to 3 energy.',
    'Choose End turn.',
  ],
  [
    'lift',
    18,
    'Finish the job',
    'Discards reshuffle when you need more cards. Spend 2 energy to hit the frozen fire for 7.',
    'Pick Heavy Lift.',
  ],
  [
    'low',
    2,
    'Scoop first',
    'Reach a tent at 3+ power. Clear every fire on the way. Cross the lake first for a one-use +2.',
    'Pick Low Pass.',
  ],
  [
    'foam',
    24,
    'Spend your Echo',
    'Crew aboard! You drew two cards. Your next attack happens twice. Hit the ringed 3 twice for 1. It will be the first fire on your next pass.',
    'Pick the new Foam.',
  ],
  [
    'low',
    9,
    'Fly the ladder',
    'The last row now reads 1, 2, 3. Rescue both crews to win immediately, even with fires left.',
    'Choose Low Pass.',
  ],
  [
    'foam',
    6,
    'Find the junction',
    'Each blue link costs 3 health. Freeze or clear either end. Both links share one fire. Can you stop both at once?',
    'Try Foam or Heavy Lift.',
  ],
  [
    null,
    null,
    'Hold the tower',
    'No links left. End this turn to finish the drill. Protect the tower for an extra draw and an upgraded draft.',
    'Choose Finish watch.',
  ],
]
function coach() {
  let k = training.step,
    [id, at, title, body, ask] = lessons[k],
    c = s.b.hand[selected]
  let line = id === 'low',
    ready = c === id || (k === 8 && c === 'lift'),
    action
  const good = ready && target === at
  let mark = null
  if (id === null) action = 'end'
  else if (!ready) action = 'select ' + s.b.hand.indexOf(id)
  else if (good) {
    action = 'play'
    ask = 'Choose Fly pass.'
    if (!k) {
      title = 'A cascade!'
      body =
        'Each fire you put out adds 1 to the rest of this sweep. From this side, 1 → 2 → 3 puts out all three. Previewing costs nothing.'
    }
    if (k === 5)
      body = 'The lake boosts 1 to 3. Each clear adds 1 more, enough for the crew at the far tent.'
    if (k === 6) body = 'Echo repeats Foam. The 3 becomes a 1, just right for the next pass.'
    if (k === 8) body = 'Both links go dark. The preview shows 0 health lost at turn end.'
    if (k === 2) body = 'The preview shows 0 health lost. One last drop makes it safe to end this turn.'
  } else if (line && target === at + (at < 5 ? 5 : -5)) {
    action = 'reverse'
    ask = 'Choose ⇄ Reverse.'
    body = !k
      ? 'Only one clear from this side. Try the smallest fire first. Reversing the preview costs no energy.'
      : 'That approach misses the crew. Try entering from the other side.'
  } else {
    mark = !k ? 7 : k === 8 && target == null ? null : at
    ask = line ? 'Tap the gold-ringed arrow.' : k === 8 ? 'Aim at the shared fire.' : 'Tap the ringed fire.'
    if (!k)
      body =
        'Sweep a row or column from either end. Preview the upper right first. The card’s corner shows its energy cost.'
    if (k === 8 && target != null)
      body = 'That would leave one live link. Follow both lines back to their common end.'
  }
  if (k === 1 && c === 'spot' && target === 18)
    body = 'See the spill in the preview? Switch to Foam to freeze the oil without starting another fire.'
  return { id, at, title, body, ask, action, good, mark, line }
}
function coachPanel() {
  let { title, body, ask, action } = coach(),
    k = training.step
  const lesson = k < 5 ? 1 : k < 8 ? 2 : 3
  const playButton = document.querySelector('#guide [data-a="play"]')
  if (playButton && !coach().good) {
    playButton.disabled = true
    playButton.textContent = 'Preview only'
  }
  const f = forecast(s)
  $('lesson').innerHTML = `<div class="schooltitle">Flight school &nbsp; / &nbsp; ${lesson} of 3</div>
  <div class="progress">${lessons.map((_, i) => '<i class="' + (i <= k ? 'lit' : '') + '"></i>').join('')}</div>
  <h3>${title}</h3><p>${body}</p><div class="task">${ask}</div>
  <hr><div class="row"><b>Current risk</b><strong>${lossText(f.loss)} ♥</strong></div><p class="small">${pressure(f)}</p>`
  document.querySelectorAll('#ui .cue').forEach((el) => el.classList.remove('cue'))
  if (action) document.querySelector('#ui [data-a="' + action + '"]')?.classList.add('cue')
}
function lessonMarker(t) {
  const { mark, line } = coach()
  if (mark == null) return
  const [x, y] = line ? port(mark) : xy(mark),
    r = (line ? 32 : 45) + Math.sin(t * 4) * 3
  oval(x, y, r, r, null, ink, 7)
  oval(x, y, r, r, null, gold, 4)
}
function schoolAction(a, i) {
  if (a === 'school') flightSchool()
  else if (a === 'campaign') {
    if (parked) {
      s = parked
      activity = schoolPark
    } else s = freshRun()
    schoolPark = []
    training = parked = null
  } else if (training && a === 'go' && s.screen === 'map') towerLesson(i)
  else return false
  $('toast').textContent = ''
  hide()
  resetSelection()
  render()
  if (s.screen === 'battle') dealHand()
  return true
}
function advanceLesson() {
  training.step++
  if (training.step === 5) rescueLesson()
  if (training.step === 8) {
    // Use a fixed, non-damaging part so the final puzzle stays deterministic.
    s.gear = ['tank']
    s.reward.gear = 'tank'
    s.reward.cards = ['low+', 'wind', 'cross']
  }
  if (training.step === 10) {
    s = { screen: 'graduated' }
    training = null
    activity = []
  }
}
