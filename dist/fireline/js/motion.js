// Measure before changing the model. Match survivors by old slot, never card
// name (there may be several identical cards or a same-turn reshuffle).
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const handCards = () => Array.from(document.querySelectorAll('#hand .card'))
function bounds(el) {
  const r = el.getBoundingClientRect(),
    stage = $('stage').getBoundingClientRect(),
    m = pocket.matches ? 1 : 1600 / stage.width
  return {
    x: ((r.left + r.right) / 2 - stage.left) * m,
    y: ((r.top + r.bottom) / 2 - stage.top) * m,
    w: r.width * m,
    h: r.height * m,
  }
}
function toss(el, from, pile, played, burn, delay) {
  const flyer = el.cloneNode(true)
  flyer.removeAttribute('data-a')
  flyer.className = 'card flyer' + (el.classList.contains('up') ? ' up' : '')
  const compact = from.w < 165
  flyer.querySelector('.title').style.fontSize = compact ? '17px' : '20px'
  flyer.querySelector('.desc').style.fontSize = compact ? '16px' : '17px'
  flyer.querySelector('.desc').style.height = compact ? '105px' : '85px'
  flyer.setAttribute('aria-hidden', 'true')
  flyer.inert = true
  Object.assign(flyer.style, {
    left: from.x - from.w / 2 + 'px',
    top: from.y - from.h / 2 + 'px',
    width: from.w + 'px',
    height: from.h + 'px',
  })
  $('stage').append(flyer)
  let dx = pile.x - from.x,
    dy = pile.y - from.y
  const track = burn
    ? [
        { transform: 'translateY(0)', opacity: 1 },
        {
          transform: 'translateY(-110px) scale(1.04) rotate(4deg)',
          filter: 'brightness(1.5)',
          opacity: 1,
          offset: 0.48,
        },
        {
          transform: 'translateY(-196px) scale(.72) rotate(-8deg)',
          filter: 'brightness(2)',
          opacity: 0,
        },
      ]
    : [
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        {
          transform: `translate(${dx * (played ? 0.08 : 0.25)}px,${played ? -105 : -66}px) scale(${played ? 1.03 : 0.79}) rotate(-7deg)`,
          offset: 0.33,
          opacity: 1,
        },
        {
          transform: `translate(${dx * 0.82}px,${dy - 60}px) scale(.4) rotate(-22deg)`,
          offset: 0.78,
          opacity: 0.94,
        },
        { transform: `translate(${dx}px,${dy}px) scale(.13) rotate(-35deg)`, opacity: 0 },
      ]
  const effect = flyer.animate(track, {
    duration: played ? 490 : 310,
    delay,
    easing: 'cubic-bezier(.23,.6,.36,1)',
    fill: 'both',
  })
  effect.onfinish = () => flyer.remove()
}
function takeHand(index = -1) {
  if (reduced.matches) return []
  const cards = handCards(),
    pile = bounds(document.querySelector('#piles .btn')),
    keep = []
  const all = index >= 0 && ['escape', 'carousel', 'dump'].includes(key(s.b.hand[index]))
  const boxes = cards.map(bounds)
  cards.forEach((el, j) => {
    if (index >= 0 ? !all && j !== index : s.b.keep) keep.push(boxes[j])
    else {
      toss(
        el,
        boxes[j],
        pile,
        index === j,
        index === j && info(s.b.hand[j]).burn,
        index === j ? 0 : j * 21,
      )
      el.style.visibility = 'hidden'
    }
  })
  return keep
}
function dealHand(before = [], delay = 0) {
  if (reduced.matches || s.screen !== 'battle') return
  if (pocket.matches) {
    handCards().forEach((el, i) => {
      if (i >= before.length)
        el.animate(
          [
            { opacity: 0, transform: 'translateY(16px) rotate(-5deg)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 225, delay: delay + (i - before.length) * 38, fill: 'backwards' },
        )
    })
    return
  }
  const cards = handCards(),
    pile = bounds(document.querySelector('#piles .back'))
  const boxes = cards.map(bounds)
  cards.forEach((el, j) => {
    const from = before[j] || pile,
      end = boxes[j],
      dx = from.x - end.x,
      dy = from.y - end.y
    if (before[j]) {
      el.animate(
        [
          { translate: dx + 'px ' + dy + 'px', scale: from.w / end.w + ' 1' },
          { translate: '0px 0px', scale: '1' },
        ],
        { duration: 285, easing: 'cubic-bezier(.18,.8,.21,1)' },
      )
    } else {
      const wait = delay + (j - before.length) * 50
      if (j - before.length < 5) paper(wait / 1000 + 0.18)
      // A moving card must not capture a board tap as it crosses the
      // southern entry arrows. Enable it as it settles into the fan.
      // Bottom-edge origin on the fanned cards. Offset up to start at the pile.
      el.animate(
        [
          {
            pointerEvents: 'none',
            translate: dx + 'px ' + (dy - 110) + 'px',
            transform: 'perspective(700px) rotateY(78deg) rotate(-16deg) scale(.33)',
            opacity: 0.2,
          },
          {
            pointerEvents: 'none',
            translate: dx * 0.53 + 'px -119px',
            transform: 'perspective(700px) rotateY(36deg) rotate(-10deg) scale(.8)',
            opacity: 1,
            offset: 0.4,
          },
          {
            pointerEvents: 'none',
            translate: dx * 0.05 + 'px -29px',
            transform: 'perspective(700px) rotateY(-4deg) rotate(2deg) scale(1.015)',
            offset: 0.79,
          },
          {
            pointerEvents: 'auto',
            translate: '0px 0px',
            transform: getComputedStyle(el).transform,
            opacity: 1,
          },
        ],
        { duration: 495, delay: wait, easing: 'cubic-bezier(.25,.51,.36,1)', fill: 'backwards' },
      )
    }
  })
}

// Close the vacated slot while the aircraft is moving. Draws are revealed
// on landing. They then reflow the survivors from these interpolated positions.
function closeGap(index, boxes) {
  const playButton = document.querySelector('#guide .primary')
  playButton.classList.remove('cue')
  playButton.disabled = true
  playButton.textContent = 'In flight'
  const cards = handCards()
  if (cards.length <= 1 || !boxes.length) return
  if (pocket.matches) return
  const dx = (parseFloat(cards[1].style.left) - parseFloat(cards[0].style.left)) / 2
  let slot = 0
  cards.forEach((el, j) => {
    if (j === index) return
    const x = j < index ? dx : -dx
    // A fast keyboard player may commit before the last card has landed.
    // Preserve its current position and finish the deal as the row closes.
    const from = boxes[slot]
    el.getAnimations().forEach((anim) => anim.cancel())
    const to = bounds(el)
    boxes[slot++] = { ...to, x: to.x + x }
    el.animate(
      [
        { translate: from.x - to.x + 'px ' + (from.y - to.y) + 'px', scale: String(from.w / to.w) },
        { translate: x + 'px 0px', scale: '1' },
      ],
      { delay: 115, duration: 315, easing: 'cubic-bezier(.25,.74,.25,1)', fill: 'both' },
    )
  })
}

// A short, quiet band of noise as a card turns over, through the same mute bus.
function paper(wait) {
  if (!audioCtx || muted) return
  const c = audioCtx,
    source = c.createBufferSource(),
    filter = c.createBiquadFilter()
  let buf = c.createBuffer(1, Math.ceil(0.066 * c.sampleRate), c.sampleRate),
    d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++)
    d[i] = (Math.random() - 0.5) * 0.082 * Math.sin((Math.PI * i) / d.length) ** 2
  source.buffer = buf
  filter.type = 'bandpass'
  filter.frequency.value = 1450 + Math.random() * 550
  source.connect(filter).connect(mix(c))
  source.start(c.currentTime + wait)
}
