// Progress is kept outside the run. Reading or equipping a finish cannot
// change the RNG, hand, route or saved combat position.
let book = {
  rows: [],
  endings: [],
  stormWins: 0,
  medals: {},
  seen: [],
  heard: [],
  cards: [],
  parts: [],
  wins: 0,
  completed: 0,
  flown: 0,
  freight: 0,
  passed: 0,
  finish: 0,
  settled: false,
  contacts: [],
  dailyBest: {},
}
const finishes = [
  ['Alpine', 'Factory colors', '#d7fbff', '#fff6c7', () => true],
  ['Sunbird', 'Safely finish the first watch', '#ffbe4c', '#ff8757', () => book.passed > 0],
  ['Sea glass', 'Deliver a haul', '#57ebce', '#65f0e8', () => book.freight > 0],
  ['Aurora', 'Meet four crew members', '#d4acff', '#b5a0ff', () => book.heard.length >= 4],
  ['Afterglow', 'Save all three regions', '#ff8d91', '#ffb065', () => book.wins > 0],
  ['Kelp forest', 'Complete a three-part story', '#90ec83', '#d1fb96', () => book.endings.length > 0],
  ['Eclipse', 'Win Black Sky with extra conditions', '#ffa0ee', '#ac8dff', () => book.stormWins > 0],
]
function currentFinish() {
  return finishes[training ? 0 : book.finish] || finishes[0]
}
function dailyFlight() {
  const date = new Date().toISOString().slice(0, 10)
  return {
    date,
    plane: planes[Math.floor(Date.parse(date + 'T00:00:00Z') / 86400000) % 4],
    seed: 'RADIO-' + date,
  }
}
const modeName = (q) => weatherNames[q.black ? 2 : q.red ? 1 : 0]
function scoreFor(q) {
  return (
    1000 * q.stats.battles +
    q.hp * 10 +
    q.stats.rescues * 30 +
    q.stats.delivered * 60 +
    q.stats.caches * 15 -
    q.stats.turns
  )
}
function fileFlight(q, result) {
  if (!q?.airframe || book.settled) return
  const score = scoreFor(q)
  const record = {
    seed: q.seed,
    red: q.red,
    black: q.black,
    flags: q.flags,
    rig: q.rig,
    airframe: q.airframe,
    daily: q.daily,
    result,
    score,
    hp: q.hp,
    stats: { ...q.stats },
    deck: q.deck.slice(),
    gear: q.gear.slice(),
    stage: q.stage,
    date: new Date().toISOString().slice(0, 10),
    path: q.path.slice(),
    route: q.path.map((i, z) => q.route[z][i].name),
  }
  book.rows.unshift(record)
  book.rows.length = Math.min(book.rows.length, 40)
  book.flown++
  if (result !== 'Retired') book.completed++
  if (result === 'Victory') {
    book.wins++
    if (q.flags) {
      book.stormWins++
      book.medals[q.flags] = (book.medals[q.flags] || 0) + 1
    }
  }
  if (q.daily && result !== 'Retired') {
    book.dailyBest[q.daily] = Math.max(score, book.dailyBest[q.daily] ?? -Infinity)
  }
  book.settled = true
}
function chart() {
  if (training || !s.airframe || s.screen === 'graduated') return
  const add = (list, item) => {
    if (item != null && !list.includes(item)) list.push(item)
  }
  if (s.screen === 'battle') book.settled = false
  for (const c of s.deck) add(book.cards, key(c))
  for (const p of s.gear) add(book.parts, p)
  if (s.b?.threat) add(book.seen, s.b.threat)
  if (s.screen === 'signal') {
    add(book.heard, contacts[node(s).who][1])
    add(book.contacts, node(s).who)
  }
  if (s.stats.battles >= 2) book.passed = 1
  if (s.stats.ending) add(book.endings, s.stats.ending)
  if (s.stats.delivered) book.freight = 1
  if (['victory', 'defeat'].includes(s.screen)) fileFlight(s, s.screen === 'victory' ? 'Victory' : 'Defeat')
  const skin = currentFinish()
  $('stage').style.setProperty('--finish', skin[2])
  $('stage').classList.toggle('painted', !training && book.finish !== 0)
}
function retirePrevious() {
  const prev = training || s.screen === 'home' || s.screen === 'graduated' ? parked : s
  if (prev?.airframe && !book.settled) fileFlight(prev, 'Retired')
}
function dispatchFromLog(row) {
  retirePrevious()
  s = sortie(() =>
    newRun(row.seed, row.red, row.airframe, {
      daily: row.daily,
      black: row.black,
      rig: row.rig,
      flags: row.flags,
    }),
  )
  training = parked = null
  $('toast').textContent = ''
  hide()
  resetSelection()
  render()
  dealHand([], 90)
}
function archiveDetail(i) {
  const f = book.rows[i]
  if (!f) return ''
  return `<div class="ledgerDetail"><div class="recordHead">${airPortrait(f.airframe)}<div>
 <strong>${f.date} UTC · ${modeName(f)} · Seed ${esc(f.seed)}</strong>
 <h2>${aircraft[f.airframe].name} / ${f.result}</h2><p>${[f.rig && RELICS[rigName(f.airframe)][0], flagNames(f), f.stats.ending].filter(Boolean).join(' · ')}</p>
 <div class="flightMetrics">${[
   [f.stats.battles, 'Missions'],
   [f.stats.turns, 'Turns'],
   [f.hp, 'Health'],
   [f.stats.rescues, 'Rescues'],
   [f.stats.delivered, 'Hauls'],
   [f.score, 'Score'],
 ]
   .map(([v, k]) => '<div><b>' + v + '</b><span>' + k + '</span></div>')
   .join('')}</div></div></div>
 <div class="flightStory"><strong>Peak turn · ${f.stats.record} removed</strong><p>${esc(f.stats.story || 'No drops recorded')}</p></div>
 <div class="trackList">${f.route.map((name, z) => '<span class="' + (border.includes(z) ? 'bossStop' : '') + '"><i>' + pad(z + 1) + '</i>' + name + '</span>').join('')}</div>
 <div class="ledgerFoot"><div><h3>Deck · ${f.deck.length}</h3><p>${f.deck.map((c) => info(c).name + (c.endsWith('+') ? '+' : '')).join(' · ')}</p></div>
 <div><h3>Equipment</h3><p>${f.gear.map((k) => RELICS[k][0]).join(' · ')}</p></div></div>
 ${btn('Replay · replace run', 'fromLog ' + i, 'orange')}</div>`
}
function mailbag() {
  if (!book.endings.length) return ''
  return (
    '<div class="mailbag">' +
    serials
      .filter((arc) => book.endings.includes(arc[2][0]))
      .map((arc) => {
        const [name, person, line, , , , plate] = arc[2]
        return (
          '<article>' +
          art(144 + plate) +
          '<div><strong>' +
          name +
          ' · ' +
          crew[person][0] +
          '</strong><p>“' +
          line +
          '”</p></div></article>'
        )
      })
      .join('') +
    '</div>'
  )
}
function challengeRecord() {
  const wins = Object.keys(book.medals).length
  return (
    '<h3>Black Sky · ' +
    wins +
    ' / 15 combinations won</h3><section class="medals">' +
    Array.from(
      { length: 15 },
      (_, k) =>
        '<span class="' +
        (book.medals[k + 1] ? 'passed' : '') +
        '" title="' +
        flagNames({ flags: k + 1 }) +
        '">' +
        (book.medals[k + 1] ? '✓ ' : '') +
        [1, 2, 4, 8].map((bit, j) => ((k + 1) & bit ? 'FTRS'[j] : '–')).join('') +
        '</span>',
    ).join('') +
    '</section><p>F · Fog Bank &nbsp; T · Thin Air &nbsp; R · Rationing &nbsp; S · Fire Season. Combine them in Flight plan.</p>'
  )
}
function logContent(tab, i) {
  if (tab === 0)
    return i >= 0
      ? archiveDetail(i)
      : `<h2>Flight history</h2><p>Last 40 runs · Select a flight for its route, deck and best turn.</p>
 ${
   book.rows
     .map(
       (f, k) => `<button data-a="record ${k}" class="logRow">
 <b>${insignia(f.airframe)} ${aircraft[f.airframe].name} · ${f.result}</b><span>${f.daily ? 'Daily' : modeName(f)}</span><span>${esc(f.seed)}</span><span>Stop ${f.stage + 1}</span><span>${f.score} pts ›</span></button>`,
     )
     .join('') ||
   '<p class="mint">Your first flight is still ahead. A concluded or retired campaign will appear here.</p>'
 }`
  if (tab === 1)
    return `<h2>Fire atlas · ${book.seen.length} / ${threats.length}</h2><div class="atlasRows">${threats.map((k) => `<article>${book.seen.includes(k) ? omen(k) + '<p>' + (warnings[k] || briefing[k]) + '</p>' : '<div class="undiscovered">Uncharted</div>'}</article>`).join('')}</div>`
  if (tab === 2)
    return `<h2>Crew · ${book.contacts.length} / ${contacts.length} calls heard</h2><p class="mint">Stories finished · ${book.endings.length} / 8 · ${book.endings.join(' · ') || 'Take a signal on stop 4 and follow the calls across both crossings.'}</p>${mailbag()}<div class="people">${crew
      .map(
        ([name, role], j) =>
          `<article class="row">${officer(j)}<div><h3>${name}</h3><strong>${role}</strong><p>${
            book.heard.includes(j)
              ? book.contacts
                  .filter((k) => contacts[k][1] === j)
                  .map((k) => contacts[k][0])
                  .join(' · ')
              : 'Find a radio signal'
          }</p></div></article>`,
      )
      .join('')}</div>`
  if (tab === 3)
    return `<h2>Flight colors</h2><p>Change your instrument trim and the color of your drop trail. Flight performance stays the same.</p>
 ${finishes.map(([name, hint, tone, _, unlocked], k) => `<button class="logRow colorChoice" data-a="color ${k}" ${unlocked() ? '' : 'disabled'}><i style="background:${tone}"></i><b>${name}</b><span>${hint}</span><span>${book.finish === k ? '✓ In use' : unlocked() ? 'Use' : 'Locked'}</span></button>`).join('')}
 <h3>Black Sky · ${book.wins ? 'Unlocked' : 'Win a campaign to unlock'}</h3><p>Expert rules. From stop 4, each group of 5 plays costs 1 health at turn end. A squall also costs 1 on turn three, rising to 3. Clear the mission before weather to dodge both.</p>${challengeRecord()}`
  if (tab === 4) {
    const day = dailyFlight()
    return `<div class="daily"><div>${airPortrait(day.plane)}</div><div><strong>${day.date} · Changes at 00 UTC</strong><h2>${aircraft[day.plane].name} / Expert</h2><p>One seed and one aircraft worldwide. Repeat for a personal best on this device. Uses your computer’s UTC date.</p><p class="gold">Today's best · ${book.dailyBest[day.date] ?? 'Unflown'}</p>
 <p>1,000 per mission won, 10 per health left, 30 per rescue, 60 per haul and 15 per cache. Subtract one per turn.</p>
 ${btn('Fly daily · replace run', 'startDaily', 'orange')}</div></div>`
  }
  return album()
}
function openLog(tab = 0, i = -1) {
  clearTip()
  modal = 'archive'
  $('modal').innerHTML = `<section class="panel dialog archive">
 <div class="row"><div><strong>Flight history</strong><h2>${book.completed} completed · ${book.wins} won</h2></div>${btn('Close', 'close')}</div>
 <nav class="row">${['Flights', 'Fire atlas', 'Crew', 'Colors', 'Daily', 'Collection'].map((a, k) => btn(a, 'tab ' + k, tab === k ? 'good' : '')).join('')}</nav>
 <div class="pages">${logContent(tab, i)}</div></section>`
}
function archiveAction(a, i) {
  if (a === 'log' || a === 'daily') {
    openLog(a === 'daily' ? 4 : 0)
    return true
  }
  if (modal !== 'archive') return false
  if (a === 'tab') openLog(i)
  else if (a === 'record') openLog(0, i)
  else if (a === 'color' && finishes[i][4]()) {
    book.finish = i
    chart()
    save()
    openLog(3)
  } else if (a === 'fromLog') dispatchFromLog(book.rows[i])
  else if (a === 'startDaily') {
    const q = dailyFlight()
    dispatchFromLog({ seed: q.seed, red: true, daily: q.date, airframe: q.plane })
  } else return false
  return true
}
