// Committed activity survives a save, while projections live only in the UI.
// The recorder is strictly scoped to the same action that changes the state.
let activity = [],
  schoolPark = [],
  potential = null,
  railFocus = '',
  railPinned = false,
  pulseNow = false
const showGear = (k) => RELICS[k]?.[0] || info(k).name
function sortie(fn) {
  const { result, entries } = recorded(fn)
  if (result?.screen === 'battle' || s?.screen === 'battle') {
    activity = [{ title: 'Departure', entries }]
    pulseNow = true
  }
  return result
}
function landCard(c, outcome) {
  const b = outcome.s.b
  activity = [
    {
      title: info(c).name + (c.endsWith('+') ? '+' : ''),
      entries: outcome.entries,
      play: true,
      turn: b.turn,
      num: b.plays,
      burn: b.burn.length,
      points: outcome.points,
    },
  ]
  pulseNow = true
}
function landWeather(turn, entries) {
  activity = [...activity, { title: 'Turn ' + turn + ' end', entries }]
  pulseNow = true
}
function currentPowers() {
  if (!s.b || !['battle', 'reward', 'workshop', 'victory', 'defeat'].includes(s.screen)) return {}
  const turbo = s.b.burn.reduce((n, c) => (key(c) === 'turbo' ? n + (c.endsWith('+') ? 2 : 1) : n), 0)
  return {
    ...s.b.powers,
    ...(turbo ? { turbo } : {}),
    ...(s.b.chill ? { thaw: s.b.chill } : {}),
    ...(s.b.auto ? { relay: s.b.auto } : {}),
  }
}
function railMarkup() {
  const ids = [...new Set([...s.gear, ...Object.keys(currentPowers())])]
  return (
    '<div class="rack"><div class="sockets">' +
    ids
      .map(
        (k) =>
          '<button class="socket' +
          (RELICS[k] ? '' : ' activePower') +
          '" data-part="' +
          k +
          '" aria-label="' +
          esc(showGear(k)) +
          '" aria-describedby="readback">' +
          (RELICS[k] ? gearImage(k) : art(painting(k))) +
          '<i></i></button>',
      )
      .join('') +
    '</div><button id="chain" data-part="@" aria-label="Action sequence" aria-describedby="readback"></button></div>'
  )
}
const sourceSet = (rows) => new Set(rows.flatMap((row) => row.entries.map((e) => e.source)))
function predict(index = selected, inspecting = false) {
  const b = s.b,
    c = b?.hand[index]
  potential = null
  if (s.screen !== 'battle' || !c) return
  const title = info(c).name + (c.endsWith('+') ? '+' : '')
  if (!inspecting && preview) {
    potential = {
      title,
      entries: preview.entries,
      points: preview.points,
      confirmed: sourceSet([preview]),
      maybe: new Set(),
    }
  } else {
    // No aim yet. Only effects present on every legal target are certain.
    const sets = aims(s, c).map((a) => sourceSet([recorded(() => play(structuredClone(s), index, a))]))
    const all = new Set(sets.flatMap((g) => [...g]))
    const sure = new Set([...all].filter((k) => sets.every((g) => g.has(k))))
    potential = {
      title,
      entries: [],
      confirmed: sure,
      maybe: new Set([...all].filter((k) => !sure.has(k))),
      untargeted: true,
      inspecting,
    }
  }
}
function digest(r) {
  const n = r.entries.reduce((n, e) => n + (e.count || 0), 0)
  return [r.points && r.points + ' intensity removed', n && 'Draw ' + n].filter(Boolean).join(' · ')
}
function paintRail() {
  if (!$('chain')) return
  const last = sourceSet(activity),
    row = potential || activity.at(-1)
  const recent =
    s.screen !== 'map' && ['reward', 'battle', 'workshop', 'defeat', 'victory'].includes(s.screen)
  const inspectHint = pocket.matches ? 'Tap for effects' : 'Hover for effects'
  const badge = potential
    ? potential.inspecting
      ? 'CARD'
      : potential.untargeted
        ? 'AIM'
        : 'PLAN'
    : recent
      ? 'LAST'
      : 'LOG'
  $('chain').innerHTML =
    '<div><b>' +
    badge +
    '</b> ' +
    (row?.title || 'Equipment') +
    '</div><small>' +
    (row?.untargeted
      ? row.maybe.size
        ? '? Depends on aim'
        : inspectHint
      : (row && digest(row)) || inspectHint) +
    '</small>'
  $('chain').classList.toggle('ahead', !!potential)
  const powers = currentPowers()
  for (const el of document.querySelectorAll('.socket')) {
    const k = el.dataset.part,
      fired = last.has(k) && recent,
      yes = potential?.confirmed.has(k),
      maybe = potential?.maybe.has(k)
    el.classList.toggle('priceSource', k === 'atlas' && !!yes)
    el.classList.toggle('fired', fired)
    el.classList.toggle('will', !!yes)
    el.classList.toggle('could', !!maybe)
    el.querySelector('i').textContent = maybe ? '?' : yes ? '›' : fired ? '✓' : powers[k] || ''
    if (fired && pulseNow && !reduced.matches) {
      const n = activity.at(-1).entries.findIndex((e) => e.source === k)
      if (n >= 0)
        el.animate(
          [
            { transform: 'translateY(0)' },
            { transform: 'translateY(4px) scale(1.14)', filter: 'brightness(1.8)', offset: 0.26 },
            { transform: 'none' },
          ],
          { duration: 510, delay: Math.min(360, n * 40) },
        )
    }
  }
  pulseNow = false
  if (railFocus) readPart(railFocus)
}
function partStatus(k) {
  const b = s.b
  if (s.screen !== 'battle')
    return ['reward', 'victory', 'workshop', 'defeat'].includes(s.screen)
      ? 'Mission complete'
      : 'Installed · next sortie'
  const used = {
    pump: b.pumped,
    tank: !b.first,
    sextant: !b.first,
    pickaxe: b.pickUsed,
    impeller: b.impellerUsed,
    backwash: b.backwashUsed,
    mirrorIce: b.rimeUsed,
    brine: b.brineUsed,
    shoes: b.shoesUsed,
    swift: b.triple,
    refund: b.double,
    spark: b.kills,
    wake: b.wakeUsed,
    shell: b.shellUsed,
    whistle: b.whistleUsed,
    sonar: !b.sonar,
    pulley: b.pulleyUsed,
    atlas: b.heavy,
    recall: b.recallUsed,
    punch: b.punchUsed,
    transmitter: b.axisUsed,
    primer: b.plays,
    exhaustPipe: b.burns,
    thaw: b.chilled,
    vane: b.vaneUsed,
    shelf: b.shelfUsed,
    lamp: b.lampUsed,
  }
  const turn = used[k] ? 'Spent this turn' : 'Available this turn'
  const status = {
    pump: b.banked
      ? 'Next sweep +' + b.banked + (b.pumped ? ' · recharges next turn' : ' · can still recharge')
      : turn,
    pressure: b.banked + ' stored this turn',
    inverter:
      b.plays < 6 ? 'Play ' + b.plays + ' · next pulse on ' + (b.plays < 3 ? 3 : 6) : 'Both pulses spent',
    hotwire: b.plays < 3 ? 'Double refund on play 3' : 'Refund spent',
    reservoir: 'Would carry ' + Math.min(has(s, 'wheel') ? 3 : 5, b.energy) + ' energy',
    wheel: 'Carry limit 3',
    computer: b.recorded ? 'Line recorded · shield armed' : 'No line recorded',
    projector: b.projectedDraw ? 'Axis draw spent' : 'Axis draw available',
    magnet: b.plays >= 6 ? 'Both pulses spent' : 'Next pulse on ' + (b.plays >= 3 ? 6 : 3),
    stator: b.plays >= 6 ? 'Both pulses spent' : 'Next pulse on ' + (b.plays >= 3 ? 6 : 3),
    coil: (b.plays % 3) + ' / 3 plays',
    circuit: b.plays >= 4 ? 'Spent this turn' : b.plays + ' / 4 plays',
    clock: b.plays > 1 ? 'Window closed' : b.plays + ' / 2 plays',
    goggles: b.kills || b.plays >= 3 ? 'Window closed' : b.plays + ' / 3 plays · no clears',
    tubes: b.burn.length >= 2 ? 'Spent this battle' : b.burn.length + ' / 2 burned',
    exhaust: (b.burn.length % 3) + ' / 3 burned',
    piston: b.valveUsed ? 'Spill active · refund spent' : 'Spill and refund available',
    spare: b.energy + ' energy left',
    bankBox: b.energy + ' energy left',
    coin: b.energy + ' energy left',
    crystal: b.ice.filter(Boolean).length + ' frozen',
    tern: b.ice.filter(Boolean).length + ' frozen',
    daybreak: b.burns ? 'First burn passed' : b.sunrise ? 'Armed' : 'From next turn',
    med: s.hp + ' / 24 health',
    gearing: b.next + ' energy banked',
    relay: b.auto + ' end-turn power',
    scope: b.recorded ? 'Recording active' : 'No line recorded',
    aurora: b.recorded ? 'Recording active' : 'No line recorded',
  }
  return (
    status[k] ||
    (k in used
      ? turn
      : ['kicker', 'cell', 'jacket', 'glider', 'coolant', 'satchel'].includes(k)
        ? 'Opening effect'
        : 'Passive · in service')
  )
}
function rowsFor(row, k, project) {
  let out = ''
  row.entries.forEach((e, i) => {
    if (k !== '@' && e.source !== k) return
    const name = e.source === '@' ? row.title : showGear(e.source)
    const action =
      e.blind && project
        ? 'Keep hand · energy depends on draws'
        : e.amount
          ? e.amount +
            ' intensity removed' +
            (e.targets > 1 ? ' · ' + e.targets + ' hits' : '') +
            (e.clears ? ' · ' + tally(e.clears, 'clear') : '')
          : e.text
    out +=
      '<div class="readStep"><em>' +
      '#' +
      (i + 1) +
      '</em><div>' +
      (k === '@' ? '<b>' + name + '</b> · ' : '') +
      action +
      '</div></div>'
  })
  if (!out) return ''
  if (k !== '@') {
    const hits = row.entries.filter((e) => e.source === k && e.amount)
    if (hits.length > 1)
      out = '<small>' + hits.reduce((n, e) => n + e.amount, 0) + ' intensity removed in total</small>' + out
  }
  return (
    '<section class="' +
    (project ? 'planned' : 'happened') +
    '"><strong>' +
    (project ? 'Forecast' : row.play ? 'Played · T' + row.turn + ' / ' + row.num : 'Resolved') +
    ' &nbsp; ' +
    row.title +
    '</strong>' +
    out +
    '</section>'
  )
}
function closePart() {
  railFocus = ''
  railPinned = false
  $('readback').hidden = true
}
function readPart(k) {
  const el = document.querySelector('[data-part="' + k + '"]')
  if (!el || modal || busy || film) return closePart()
  clearTip()
  railFocus = k
  const box = $('readback'),
    all = k === '@',
    p = currentPowers()
  box.hidden = false
  box.classList.toggle('flightTip', s.screen === 'battle')
  box.classList.toggle('pinned', railPinned)
  let text = ''
  if (all)
    text =
      '<h3>Action sequence</h3><small>Mint › forecast · ? aim-dependent<br>Gold ✓ resolved · ◆ power</small>'
  else {
    const power = p[k],
      kind = partIds.includes(k)
        ? 'Aircraft'
        : modules.includes(k)
          ? 'Module'
          : rigs.includes(k)
            ? 'Rig'
            : power
              ? 'Power ×' + power
              : fleet.includes(k)
                ? 'Support'
                : 'Equipment'
    const rule =
      RELICS[k]?.[1] ||
      powerRules[k] ||
      (k === 'turbo'
        ? 'All sweeps get +' + power + ' this battle.'
        : k === 'relay'
          ? 'Hit the hottest fire for ' + power + ' before threats act.'
          : 'First frozen clear on your turn gives 1 energy' + (power > 1 ? ' and draws 1' : '') + '.')
    text =
      '<small>' +
      kind +
      ' &nbsp; / &nbsp; ' +
      partStatus(k) +
      '</small><h3>' +
      showGear(k) +
      '</h3><p>' +
      rule +
      '</p>'
  }
  if (potential) {
    if (potential.untargeted) {
      const list = (set) =>
        [...set]
          .filter((x) => x !== '@')
          .map(showGear)
          .join(', ')
      text +=
        '<section class="planned"><strong>Choose a target</strong>' +
        (all
          ? 'All aims · ' +
            (list(potential.confirmed) || 'Card only') +
            '<br>? Some aims · ' +
            (list(potential.maybe) || 'None')
          : potential.maybe.has(k)
            ? 'Depends on the target'
            : potential.confirmed.has(k)
              ? 'Triggers on every legal aim'
              : 'No trigger on this card') +
        '</section>'
    } else text += rowsFor(potential, k, true)
  }
  for (const row of activity.slice().reverse()) text += rowsFor(row, k, false)
  box.innerHTML =
    '<small>' +
    (railPinned ? 'Pinned · Esc or click again to close' : 'Click to pin & scroll') +
    '</small>' +
    text
  const bounds = $('stage').getBoundingClientRect(),
    r = el.getBoundingClientRect()
  box.style.left =
    s.screen === 'battle'
      ? '12px'
      : Math.max(
          12,
          Math.min(
            1588 - box.offsetWidth,
            (((r.left + r.right) / 2 - bounds.left) * 1600) / bounds.width - box.offsetWidth / 2,
          ),
        ) + 'px'
  box.scrollTop = 0
}
document.addEventListener('pointerover', (e) => {
  const k = e.target.closest('[data-part]')?.dataset.part
  if (railPinned) return
  if (!busy && !modal && s.screen === 'battle' && e.target.closest('[data-a="end"]')) {
    closePart()
    const { entries } = recorded(() => endTurn(structuredClone(s)))
    potential = {
      title: 'End turn',
      entries,
      confirmed: sourceSet([{ entries }]),
      maybe: new Set(),
      ending: true,
    }
    paintRail()
    return
  }
  if (potential?.ending && !busy) {
    predict()
    paintRail()
  }
  if (k) readPart(k)
  else if (railFocus) closePart()
})
document.addEventListener('focusin', (e) => {
  const k = e.target.closest('[data-part]')?.dataset.part
  if (k) {
    if (!railPinned || railFocus !== k) {
      railPinned = false
      readPart(k)
    }
  } else closePart()
})
document.addEventListener('click', (e) => {
  const k = e.target.closest('[data-part]')?.dataset.part
  if (e.target.closest('#readback')) return
  if (k && !(railPinned && k === railFocus)) {
    railPinned = true
    readPart(k)
  } else closePart()
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && railFocus) {
    closePart()
    e.stopImmediatePropagation()
    return
  }
  if (e.target.closest('[data-part]') && ['Enter', ' '].includes(e.key)) e.stopImmediatePropagation()
  if (railPinned && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
    $('readback').scrollTop += e.key === 'ArrowUp' ? -70 : 70
    e.preventDefault()
    e.stopImmediatePropagation()
  }
})

// A hand hover borrows the same all-legal-target projection used by selection.
// It cannot change the selected card, the locked route, or the state of play.
function inspectHand(node) {
  if (s.screen !== 'battle' || busy || modal || film || railPinned || !$('chain') || potential?.ending)
    return
  const index = node ? handCards().indexOf(node) : -1
  const discount = document.querySelector('.socket[data-part="atlas"]')
  discount?.classList.toggle(
    'priceHint',
    !!node?.querySelector('.cost.discount') && !!node?.classList.contains('off'),
  )
  if (index === selected && !potential?.inspecting) return
  if (index >= 0 && index !== selected && !reason(s, s.b.hand[index])) {
    predict(index, true)
  } else if (potential?.inspecting) predict()
  else return
  paintRail()
}
for (const type of ['pointerover', 'focusin'])
  document.addEventListener(type, (e) => {
    const node = e.target.closest('#hand .card')
    if (
      !node ||
      node.contains(e.relatedTarget) ||
      e.pointerType === 'touch' ||
      (type === 'focusin' && !node.matches(':focus-visible'))
    )
      return
    inspectHand(node)
  })
for (const type of ['pointerout', 'focusout'])
  document.addEventListener(type, (e) => {
    const node = e.target.closest('#hand .card')
    if (node && !node.contains(e.relatedTarget)) inspectHand(null)
  })
