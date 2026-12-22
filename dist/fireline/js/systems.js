// A family's stripe is a drafting aid. Triggers always look at actual plays.
const familyHints = {
  wake: 'Use a lake to start a double, then repeat a much bigger sweep.',
  crystal: 'Freeze a cluster. Break the smallest to start a chain.',
  piston: 'Aim Heavy Lift at a weak fire and turn the excess into a second hit.',
  circuit: 'Use free cards early, then spend your extra energy on a finisher.',
}
function workshop() {
  return wrap(
    `<strong>${s.stage === 7 ? 'Crossing the Divide · recovered up to ' + 4 + ' ♥' : 'Tower workshop · first refit'}</strong>
 <h1>${s.stage === 7 ? 'Pair your engines' : 'Choose your engine'}</h1>
 <p>Pick one permanent bonus for this run. Its label helps you find matching cards in rewards.<br>Any card that meets the rule can trigger the bonus.</p>
 <div class="row parts">${s.parts
   .map(
     (m, i) => `<button data-a="install ${i}" class="partChoice ${m}">${gearImage(m)}
 <div class="partBody"><span class="stripe">${families[m][0]} · ${s.deck.filter((c) => family(c) === m).length} in deck</span>
 <h2>${RELICS[m][0]}</h2><p>${RELICS[m][1]}</p><small>${familyHints[m]}</small></div><b>Install module</b></button>`,
   )
   .join('')}</div>
 <p class="small">Next boss · ${s.route[s.stage === 7 ? 15 : 7][1].name} &nbsp; / &nbsp; ${briefing[s.route[s.stage === 7 ? 15 : 7][1].name]}</p>`,
    1150,
  )
}
function liveText(c, desc) {
  const b = s.b,
    u = +c.endsWith('+')
  return (
    {
      summit:
        'Spend all ' +
        b.energy +
        ' energy. Hit ' +
        b.energy * (4 + u * 2) +
        ' (' +
        (4 + u * 2) +
        ' per energy).',
      stormgate: 'Hit all for ' + (b.carry + u + 1) + ' (' + b.carry + ' carried). Burn.',
      boiler: 'Hit all for ' + Math.min(4 + 2 * u, b.burns + u) + ' now. Counts burns this turn. Burn.',
      viaduct: 'Sweep ' + (1 + u + b.freePlays) + '. Includes +1 per free play this turn.',

      outrider: 'Hit ' + (2 + 2 * u + 2 * b.plays) + '. Includes 2 per prior play this turn.',
      junction:
        b.lastCard && info(b.lastCard).burn ? 'After burn! Sweep ' + (3 + 2 * u) + ' and draw 1.' : desc,
      pylon: [2, 5].includes(b.plays) ? 'Pulse! Sweep ' + (1 + u) + '. Draw ' + (2 + u) + '. Burn.' : desc,
      manifest:
        'Hit ' +
        (2 + u + (3 + u) * b.hand.filter((c) => info(c).cost >= 2).length) +
        '. Includes ' +
        (3 + u) +
        ' per 2+ cost in hand.',
      tug:
        'Sweep ' +
        (2 + u + (1 + u) * s.deck.filter((c) => key(c) === 'ballast').length) +
        '. Includes ' +
        (1 + u) +
        ' per Ballast in deck.',
      dart: 'Sweep ' + (1 + u) + '. Draw 1 on a clear. Burn.',
      wing:
        'Sweep ' +
        (2 + u) +
        ((b.plays + 1) % 3 === 0 ? ' twice!' : ' twice on every third play. Once now.'),
      draft: 'Draw ' + ((b.plays >= 2 ? 2 : 1) + u) + ' now. +1 from play three. Burn.',
      frame:
        b.lastCard && key(b.lastCard) !== 'frame'
          ? 'Copy ' +
            info(b.lastCard).name +
            (u || b.lastCard.endsWith('+') ? '+' : '') +
            ' for this battle. Burn.'
          : desc,
      lure: 'Grow by ' + (2 - u) + '. Next sweep +' + (3 + 2 * u) + '. Burn.',
      short: 'Gain ' + (3 + u) + ' energy. Burn.',
      freight: 'Hit all for ' + (3 + u) + '. Burn.',
      sluice: b.energy >= 4 ? 'Charged! Sweep ' + (4 + 2 * u) + ' with 4+ energy.' : desc,
      deluge: b.energy >= 6 ? 'Charged! Hit all for ' + (4 + 2 * u) + '. Burn.' : desc,
      beacon:
        'Hit all for ' +
        (Math.ceil(b.burn.length / 2) + u) +
        ' now. ' +
        (u ? '1 + half burns ↑.' : 'Half burns ↑.') +
        ' Burn.',
      formation: 'Hit hottest for ' + (2 + u) + ' × ' + b.plays + '. One hit per prior play this turn.',
      capacitor:
        'Gain ' +
        (1 + u + Number(b.burn.length >= 2)) +
        ' energy. ' +
        (b.burn.length >= 2 ? 'Boosted!' : '+1 after 2 burns.') +
        ' Burn.',
      breach: b.heavy ? 'Primed! Hit one fire for ' + (8 + 4 * u) + '.' : desc,
      rush: 'Sweep ' + (1 + u + b.scoops * (2 + u)) + '. Includes +' + (2 + u) + ' per scoop this battle.',
      glide: 'Sweep ' + (1 + u + b.kills) + '. Includes +1 per clear this turn.',
    }[key(c)] || desc
  )
}
function cockpit(b, f) {
  return training ? '' : readableFlight(b, f)
}
function payback(result) {
  const { signals, points, chain } = result
  if (!signals.length && chain < 3) return
  const el = document.createElement('div')
  el.className = 'payback'
  el.innerHTML =
    (points ? '<b>' + points + ' removed</b> ' : '') + [...new Set(signals)].slice(0, 4).join(' · ')
  $('ui').append(el)
  if (!reduced.matches) {
    el.animate(
      [
        { opacity: 0, transform: 'translateY(16px) scale(.9)' },
        { offset: 0.13, opacity: 1, transform: 'translateY(0)' },
        { offset: 0.79, opacity: 1 },
        { opacity: 0, transform: 'translateY(-8px)' },
      ],
      { duration: 1850, fill: 'forwards' },
    )
    document
      .querySelector('.cockpit')
      ?.animate([{ boxShadow: '0 0 30px ' + mint }, { boxShadow: 'none' }], { duration: 680 })
  }
  setTimeout(() => el.remove(), 1850)
  sound(7 + Math.min(12, signals.length * 2), 0.28)
  if (chain >= 3 || signals.length >= 2) sound(19, 0.46, 0.11)
}
function smokeText(b, f) {
  if (!b.smoke) return ''
  let rate = smokeRate(s) || b.smoke
  return (
    '<p class="haze">' +
    (!smokeRate(s) ? 'Smoke from turn 2' : 'Smoke ' + lossText(f.smoke || 0) + ' ♥ included') +
    '<br>1 ♥ per ' +
    rate +
    ' fires left, even frozen.' +
    (rate !== b.smoke ? ' Then per ' + b.smoke + '.' : '') +
    '</p>'
  )
}
// Punch inlets through the painted island into the real animated water.
function coast(b, plate, t) {
  ctx.save()
  if (b.sea.length) {
    for (let i of b.sea) {
      // Extend the cut beyond each exterior side to remove the old cliff.
      const u = Math.floor(i / 5),
        v = i % 5
      const point = (r, c) => [808 + (r + c - 4) * W, 349 + (r - c) * H]
      const r0 = u - (u === 0 ? 2 : 0.5),
        r1 = u + (u === 4 ? 2 : 0.5)
      const c0 = v - (v === 0 ? 2 : 0.5),
        c1 = v + (v === 4 ? 2 : 0.5)
      ctx.beginPath()
      ctx.rect(0, 0, 1600, 900)
      ctx.moveTo(...point(r0, c0))
      for (let rc of [
        [r1, c0],
        [r1, c1],
        [r0, c1],
      ])
        ctx.lineTo(...point(...rc))
      ctx.closePath()
      ctx.clip('evenodd')
    }
  }
  ctx.drawImage(plate, 291, b.scene === 'pine' ? 64 : 74, 1034, b.scene === 'pine' ? 578 : 558)
  ctx.restore()
  for (let i of b.sea) {
    const [x, y] = xy(i)
    // Inward cliff faces and glints along each new shoreline.
    for (const [side, j] of [
      [-1, i - 5],
      [1, i + 1],
    ]) {
      if ((side < 0 && i < 5) || (side > 0 && i % 5 === 4) || b.sea.includes(j)) continue
      const a = x + W * side,
        v = y - H
      poly(
        [
          [x, v],
          [a, y],
          [a, y + 28],
          [x, v + 28],
        ],
        side === 1 ? '#553a30' : '#392c2d',
      )
      for (let k = 0; k < 30; k++) {
        const ax = x + (W * side * k) / 30,
          ay = v + (H * k) / 30,
          h = 18 + noise(i * 70 + k) * 12
        poly(
          [
            [ax, ay],
            [ax + side * 5, ay + 2],
            [ax + side * 3, ay + h],
            [ax, ay + h + 3],
          ],
          ['#826049', '#a46c40', '#514338', '#352833'][k % 4],
        )
        oval(ax, ay + 29 + 2 * Math.cos(t + k), 2 + noise(k) * 4, 1.7, '#ade9daac')
      }
    }
    for (let j = 0; j < 4; j++) {
      let a = x - 26 + 31 * Math.sin(i + j * 7 + t * 0.68),
        v = y - 15 + j * 10 + 2 * Math.cos(j + t * 1.8)
      oval(a, v, 7 + 7 * Math.sin(t + i + j), 1.3, '#b7fff4a3')
    }
  }
}
function mountain(i) {
  const [x, y] = xy(i)
  ctx.save()
  ctx.translate(x, y)
  ctx.lineJoin = 'round'
  oval(4, 6, 74, 23, '#0c20269f')
  const faces = [
    [
      '#163943',
      [
        [-78, 6],
        [-47, -33],
        [-36, -24],
        [-9, -69],
        [1, -72],
        [19, -41],
        [30, -49],
        [69, 7],
        [28, 26],
        [-12, 30],
      ],
    ],
    [
      '#6f9895',
      [
        [-72, 4],
        [-47, -30],
        [-29, 0],
        [-4, -65],
        [-16, 19],
      ],
    ],
    [
      '#456c75',
      [
        [0, -68],
        [22, -28],
        [10, -29],
        [35, 19],
        [0, 10],
      ],
    ],
    [
      '#a1c5bc',
      [
        [15, -21],
        [30, -45],
        [63, 5],
        [27, -24],
      ],
    ],
    [
      '#fff1c5',
      [
        [-34, -19],
        [-9, -66],
        [0, -69],
        [18, -35],
        [3, -48],
        [8, -28],
        [-7, -43],
        [-20, -22],
        [-17, -36],
      ],
    ],
    [
      '#a3dedf',
      [
        [0, -69],
        [18, -35],
        [3, -48],
        [8, -28],
        [-5, -43],
      ],
    ],
    [
      '#fff1c5',
      [
        [-63, -9],
        [-47, -30],
        [-38, -16],
        [-47, -20],
        [-52, -13],
        [-52, -18],
      ],
    ],
    [
      '#cfe2dc',
      [
        [15, -21],
        [30, -45],
        [41, -28],
        [28, -36],
      ],
    ],
  ]
  faces.forEach(([color, shape], k) => poly(shape, color, k ? null : '#09232b', 4))
  for (let j = 0; j < 12; j++) {
    const a = j * 11 - 62,
      v = 15 - Math.abs(a) * 0.16,
      h = 7 + noise(i + j) * 16
    poly(
      [
        [a - 5, v],
        [a, v - h],
        [a + 5, v],
      ],
      j % 2 ? '#0b3136' : '#27615d',
    )
  }
  ctx.restore()
}
// Keep the small terrain badge above smoke and electrical arcs.
function ridgeLabel(i) {
  const [x, y] = xy(i)
  badgeTile = i
  badge(x, y + 18, 'RIDGE', '#08272f', '#ffe4a6', 65, 25)
  badgeTile = -1
}

function debrief() {
  const b = s.b
  const h = s.lastHit
  if (!h) return ''
  const margin = h.loss - h.hp + 1
  const advice = h.spare
    ? 'You still held an energy card. Check for a last drop before ending the turn.'
    : h.dry
      ? 'Dry winds are rising. Trim your deck to reach the big drops sooner.'
      : h.smoke >= margin
        ? 'Smoke alone made the difference. Clear weak fires to get below the next smoke threshold.'
        : briefing[b.warning || b.name] ||
          (b.grid
            ? 'Trace links back to their shared endpoint. One freeze can stop several strikes.'
            : 'Try freezing the strongest attacks before a sweep.')
  return `<p><b class="gold">${b.name} · Turn ${b.turn}</b> · ${h.hp} ♥ left, ${h.loss} incoming${h.smoke ? ' (' + h.smoke + ' from smoke)' : ''}.<br>${advice}</p>`
}
