// Aircraft selection is a modal. Browsing never writes a new campaign.
const marks = {
  cascade: 'M5 8h8v7h8v7h8 M5 16h4v7h7v6h7 M17 4h4v6h7v5h5',
  pulse: 'M2 19h7l4-12 6 24 5-17 3 5h7',
  reserve: 'M6 8q12-6 24 0v19q-12 6-24 0z M6 10q12 6 24 0 M6 20q12 6 24 0 M18 13v8',
  trace: 'M3 26L17 4l16 22-16-7z M6 32l11-6 12 6',
}
function insignia(id) {
  return `<svg class="insignia" viewBox="0 0 36 36" aria-hidden="true"><path d="${marks[aircraft[id].mark]}" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.9"/></svg>`
}
function airPortrait(id) {
  const index = planes.indexOf(id)
  return `<div class="portrait" style="background-position:${(index % 2) * 100}% ${index > 1 ? 100 : 0}%"></div>`
}
function rigName(id) {
  return rigs[planes.indexOf(id)]
}
function flagNames(q) {
  return squadrons
    .filter((_, i) => q.flags & (1 << i))
    .map((row) => row[0])
    .join(' · ')
}
function flagText(q) {
  return q.flags
    ? '<div class="flagText"><strong>Black Sky · from stop 4</strong>' +
        squadrons
          .map(([n, t], i) => (q.flags & (1 << i) ? '<p><b>' + n + '</b> · ' + t + '</p>' : ''))
          .join('') +
        '</div>'
    : ''
}
function flightOptions() {
  const { id, black, rig, flags, seed } = candidate,
    part = rigName(id)
  const demo = newRun(seed, false, id, { rig }),
    early = aircraft[id].cards.slice(4 + 4 * demo.edition, 8 + 4 * demo.edition)
  return `<div class="tunePanel panel">
  <div><h2>First mission payout</h2>
  <p>Choose your reward for the first mission. You keep the ability that came with your aircraft.</p>
  ${[0, 1].map((v) => `<button class="rigOption" aria-pressed="${!!v === rig}" data-a="rig ${v}">${v ? gearImage(part) : airPortrait(id)}<div><h3>${v ? RELICS[part][0] : 'Factory'}</h3><p>${v ? RELICS[part][1] : 'Fit a random part after the rescue. Adapt as you fly.'}</p></div></button>`).join('')}
  <strong>Cards you can find early</strong><p>Your choice above changes which four aircraft cards appear first. The other four arrive in region two. All eight can appear in the final region.</p>
  <div class="sampleCards">${early.map((c) => '<div data-code="' + c + '" tabindex="0">' + art(painting(c)) + '<span>' + info(c).name + '</span></div>').join('')}</div>
  </div><div><h2>Black Sky challenges</h2>
  <p>${book.wins ? 'From stop 4. Start with at least 1 energy and draw at least 2 per refill. Stacking all four is extreme.' : 'Win a campaign to unlock Black Sky and these optional conditions.'}</p>
  ${squadrons.map(([name, text], i) => `<button data-a="toggleFlag ${i}" class="flagOption" aria-pressed="${!!(flags & (1 << i))}" ${!book.wins ? 'disabled' : ''}><b>${name}</b><span>${text}</span></button>`).join('')}
  <p class="mint">${flags && book.medals[flags] ? '✓ Won before · ' : ''}${black ? 'Black Sky · ' + (flagNames(candidate) || 'No added conditions') : book.wins ? 'Select a challenge to switch to Black Sky.' : 'Practice on Standard or Expert.'}</p>
  <p class="small">Expert with extra pressure from stop 4. Pay 1 health per five plays at turn end, plus 1 on turn three, 2 on turn four and 3 thereafter. Win before weather to dodge both.</p></div></div>`
}

let candidate
function openHangar(red, seed) {
  clearTip()
  candidate = {
    red,
    black: false,
    seed,
    blank: !$('seed')?.value.trim(),
    id: s.airframe || 'kestrel',
    page: 0,
    rig: false,
    flags: 0,
    options: false,
    detail: false,
    up: false,
  }
  chooseFrame()
}
function chooseFrame() {
  modal = 'dispatch'
  scoreScene()
  const { red, black, seed, id, detail, up, page, options, rig } = candidate
  const model = aircraft[id],
    demo = newRun(seed, red, id, { rig })
  $('modal').innerHTML = `<section class="dispatch" style="--accent:${model.tone}">
 <div class="hangarTop"><div><div class="flightTitle">${icon('trees')} FIRELINE &nbsp; / &nbsp; NEW GAME</div>
 <h1>${options ? model.name + ' · Flight plan' : detail ? model.name + ' · Loadout' : 'Choose your aircraft'}</h1></div>
 <div class="row">${options || detail ? '<span class="flightSeed">SEED &nbsp;' + esc(seed) + '</span>' : `<label class="flightSeed"><span data-word="Seed|Enter the same code to replay a route. Leave blank for a random route.">Seed</span> <input id="hullSeed" aria-label="Route seed" maxlength="36" spellcheck="false" placeholder="Random"></label><select id="difficulty" aria-label="Difficulty"><option value="0">Standard</option><option value="1" ${red && !black ? 'selected' : ''}>Expert</option><option value="2" ${black ? 'selected' : ''} ${book.wins ? '' : 'disabled'}>${book.wins ? 'Black Sky' : 'Win to unlock Black Sky'}</option></select>`}${options ? btn('Done', 'plan', 'good') : btn(detail ? 'Back to fleet' : 'Cancel', detail ? 'spec' : 'close')}</div></div>
 ${
   options
     ? flightOptions()
     : detail
       ? `<div class="inventory panel">
 <div class="row"><h3>Exclusive blueprints</h3>${['Classics', 'Set A', 'Set B'].map((v, i) => btn(v + (i === demo.edition + 1 ? ' · first' : ''), 'page ' + i, page === i ? 'good' : '')).join('')}${btn(up ? 'Show base cards' : 'Preview upgrades', 'compare')}</div>
 <div class="row blueprints">${model.cards
   .slice(4 * page, 4 * page + 4)
   .map((c) => card(c + (up ? '+' : '')))
   .join('')}</div>
 <h3>Starting deck · ${demo.deck.length} cards</h3>
 <div class="manifest">${demo.deck.map((c) => `<div data-code="${c}" tabindex="0"><i>${info(c).cost}</i><div><b>${info(c).name}</b><small>${readable(c, info(c).text)}</small></div></div>`).join('')}</div>
 </div>`
       : `<div class="runway">${planes
           .map((k, i) => {
             const p = aircraft[k]
             return `<button class="hull" aria-pressed="${id === k}" data-a="pickHull ${i}" style="--metal:${p.tone}">
 ${airPortrait(k)}<div class="hullNo">${insignia(k)} E–${p.number}</div>
 <div class="hullInfo"><small>${p.tag}</small><h2>${p.name}</h2>
 <div class="hullTrait">${p.trait}</div><p>${p.rule}</p></div>
 <div class="hullFoot">${id === k ? '✓ &nbsp; Selected' : 'Select'}<span>${p.energy} energy / turn</span></div>
 </button>`
           })
           .join('')}</div>`
 }
 <div class="readyline panel"><div class="flightHelp">${insignia(id)}<div><b>${model.name} · ${rig ? RELICS[rigName(id)][0] : model.trait}</b><p>${rig ? RELICS[rigName(id)][1] : model.tip}</p></div></div>
 <div class="row">${!detail && !options ? btn('Customize' + (rig || candidate.flags ? ' ✓' : ''), 'plan', rig || candidate.flags ? 'good' : '') : ''}${options ? '' : btn(detail ? 'Change aircraft' : 'Inspect deck', 'spec')}${btn('Fly ' + model.name + ' &nbsp; ▸', 'launch', 'launch')}</div></div></section>`
  if (!detail && !options) {
    $('difficulty').onchange = (e) => action('difficulty', Number(e.target.value))
    $('hullSeed').value = candidate.blank ? '' : seed
    $('hullSeed').onfocus = () => $('hullSeed').select()
  }
  if (red && !black && !detail && !options)
    document.querySelector('.flightHelp p').textContent =
      'Expert · Smoke hurts sooner. From the fourth map stop, expect linked fires that attack together alongside oil fires that spread when hit too lightly.'
  if (black && !detail && !options && candidate.flags)
    document.querySelector('.flightHelp p').textContent = 'Black Sky · ' + flagNames(candidate)
  else if (black && !detail && !options)
    document.querySelector('.flightHelp p').textContent =
      'Expert + pressure from stop 4. Lose 1 per 5 cards, plus 1–3 from turn 3. Win before weather to dodge it.'
}
function dispatchAction(a, i) {
  if (a === 'new' || a === 'red' || (a === 'campaign' && !parked)) {
    const seed = $('seed')?.value.trim() || (a === 'campaign' ? freshRun().seed : randomSeed())
    openHangar(a === 'red', seed)
    return true
  }
  if (modal !== 'dispatch') return false
  if ($('hullSeed')) {
    const code = $('hullSeed').value.trim()
    candidate.blank = !code
    candidate.seed = code || candidate.seed
  }
  if (a === 'plan') candidate.options = !candidate.options
  else if (a === 'page') candidate.page = i
  else if (a === 'rig') candidate.rig = !!i
  else if (a === 'toggleFlag' && book.wins) {
    candidate.flags ^= 1 << i
    candidate.black = candidate.red = true
  } else if (a === 'difficulty') {
    candidate.black = i === 2 && !!book.wins
    candidate.red = candidate.black || i === 1
    if (!candidate.black) candidate.flags = 0
  } else if (a === 'pickHull') {
    candidate.id = planes[i]
    candidate.page = 0
    sound(i * 3 + 3, 0.26)
  } else if (a === 'spec') candidate.detail = !candidate.detail
  else if (a === 'compare') candidate.up = !candidate.up
  else if (a === 'launch') {
    retirePrevious()
    s = sortie(() =>
      newRun(candidate.seed, candidate.red, candidate.id, {
        black: candidate.black,
        rig: candidate.rig,
        flags: candidate.flags,
      }),
    )
    training = parked = null
    candidate = null
    $('toast').textContent = ''
    hide()
    resetSelection()
    render()
    dealHand([], 90)
    ;[0, 7, 12].forEach((n, k) => sound(n, 0.36, k * 0.11))
    return true
  } else return false
  chooseFrame()
  return true
}
function airReadout(q, f) {
  const b = q.b,
    m = planeOf(q)
  if (q.airframe === 'kestrel') return b.banked ? 'Charged' : b.pumped ? 'Pump used' : '2 clears → +1'
  if (q.airframe === 'swift')
    return b.plays >= m.pulses * m.interval
      ? 'Full cycle'
      : m.interval -
          (b.plays % m.interval) +
          (has(q, 'hotwire') && b.plays >= 3 ? ' to pulse' : ' to refuel')
  if (q.airframe === 'atlas')
    return (
      'Next refill ' +
      (Math.min(has(q, 'wheel') ? 6 : m.capacity, m.energy + b.energy) +
        b.next -
        Number(!!f?.outage) +
        Number(b.energy === 1 && has(q, 'spare')) -
        Number(thinRefill(q)))
    )
  return b.recorded ? (f?.echoDamage ? 'Shield · ↻ −' + f.echoDamage : 'Shield ready') : 'Set a line'
}
function planePanel(q, f) {
  const id = q.airframe,
    m = planeOf(q)
  return `<div class="airReadout" data-gear="${q.rig && q.stage > 0 ? rigName(id) : m.part}" style="color:${m.tone}">${insignia(id)}<b>${m.name}</b><span>${airReadout(q, f)}</span></div>`
}
function powerRows(b) {
  return Object.keys(b.powers)
    .map(
      (k) =>
        `<div class="rowbtn">${art(info(k).art)}<div><b>${info(k).name} · ${b.powers[k]}</b>${powerRules[k]}</div></div>`,
    )
    .join('')
}
const powerRules = {
  scope: 'When your aimed lines cross, hit the intersection for this much.',
  cataract: 'Each pump trigger boosts later sweeps this battle by this much.',
  magnet: 'Draw this many cards with every inverter pulse.',
  gearing: 'Each play with printed cost 2 or more banks this much energy for next turn.',
  rowan: 'Every frozen clear stores this much power for your next sweep.',
  daybreak: 'Draw this many cards on the first burn of each future turn.',
  aurora: 'Replays add this power and freeze survivors through next turn.',
  shelf: 'The first fire you freeze each turn takes this much extra damage.',
  vane: 'The first aimed line each turn deals this much extra damage in reverse.',
  headwater: 'Each scoop boosts all later sweeps this battle by this amount.',
  governor: 'After playing a card with printed cost 2 or more, draw this many.',
  stator: 'Inverter pulses also hit the hottest fire for this much.',
}
function activePowers(b) {
  return Object.keys(b.powers)
    .map((id) => info(id).name + ' ' + b.powers[id])
    .join(' · ')
}
function hazardNote(cards) {
  return cards.some((c) => c && risk(c))
    ? '<div class="warningNote">Oversized load · Taking the marked card also adds Ballast, a 1-energy dead draw. You can upgrade or remove it.</div>'
    : ''
}
// Specter paths are snapshots, never invocations of play(). The overlay and
// tooltip consume the resolver's exact post-weather hits, including new fires.
function ghostSummary(b, f) {
  if (!f.replay) return '<div class="small">No replay before mission ends</div>'
  if (!f.replay.length) return '<div class="small lilac">Replay · No targets after fires</div>'
  const n = f.replay.filter((h) => !h.to).length
  return '<div class="small lilac">After fires · Replay −' + f.echoDamage + ' · ' + n + ' out</div>'
}
function drawGhostRoute(b, t) {
  ctx.save()
  for (const r of [...b.extraPaths, b.recorded]) {
    const [x, y] = xy(r.path[0]),
      [u, v] = xy(r.path.at(-1))
    for (const i of r.path) diamond(i, '#c687ff31', '#d1a1f8', 2.3)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(u, v)
    ctx.lineWidth = 6
    ctx.strokeStyle = '#291949'
    ctx.stroke()
    ctx.setLineDash([13, 12])
    ctx.lineDashOffset = -t * 28
    ctx.strokeStyle = '#f4cffd'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.setLineDash([])
    const a = Math.atan2(v - y, u - x)
    for (let k = 1; k < r.path.length; k++) {
      let [cx, cy] = xy(r.path[k - 1]),
        [dx, dy] = xy(r.path[k])
      chevron((cx + dx) * 0.5, (cy + dy) * 0.5, a, 0.85, '#f1ccff')
    }
  }
  ctx.restore()
}
function drawGhostHits(f) {
  if (!f?.replay) return
  const seen = new Set()
  for (const e of f.replay.slice().reverse()) {
    if (seen.has(e.i)) continue
    seen.add(e.i)
    const [x, y] = xy(e.i)
    badgeTile = e.i
    badge(x - 47, y + 17, '↻ ' + (e.to || '×'), '#2e184a', '#f1cdff', 44, 24)
  }
  badgeTile = -1
}

// Short prompts respond to the current hand, without forcing another tutorial.
function flightHint(q) {
  const b = q.b,
    hasCard = (k) => b.hand.some((c) => key(c) === k && !reason(q, c))
  switch (q.airframe) {
    case 'atlas':
      if (b.energy >= 6 && hasCard('deluge'))
        return 'Deluge is charged. Spend it before your energy falls below 6.'
      if (!q.stage && hasCard('hold'))
        return 'Use Impound to set up a bigger second turn. Unspent energy carries over.'
      if (hasCard('sluice') && b.energy === 4)
        return 'Sluice is charged at 4. Spend 1 and it loses the bonus.'
      break
    case 'kestrel':
      if (b.banked)
        return (
          'Your next sweep card starts with +' +
          b.banked +
          (has(q, 'pressure') ? '. Use it before turn end.' : '. Banked power lasts across turns.')
        )
      break
    case 'swift':
      if (has(q, 'hotwire') && b.plays === 5) return 'The last pulse can fire powers but gives no energy.'
      if (b.plays === 2 || b.plays === 5) return 'One play to refuel. Free cards count too.'
      if (!q.stage && hasCard('draft'))
        return 'On play three, Updraft draws extra and the inverter refuels you.'
      break
    case 'specter':
      if (hasCard('mirror')) return 'Mirror hits now and reverses the replay. Compare the purple arrows.'
      if (!q.stage)
        return b.recorded
          ? 'Your last line repeats after damage. A new line replaces it.'
          : 'End with a line across a forecast fire. Purple marks show your replay.'
  }
}
