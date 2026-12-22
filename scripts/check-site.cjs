// dist is the static source Vercel serves. Never overwrite it with the old Parcel landing page.
const fs = require('node:fs')
const path = require('node:path')
const { Script } = require('node:vm')
const root = path.resolve(__dirname, '../dist')
function need(relative) {
  const file = path.join(root, relative)
  if (!fs.statSync(file).isFile()) throw Error('Expected a file at ' + file)
  return file
}
for (const route of ['index.html', 'fireline/index.html', 'portfolio/index.html', 'wml.html'])
  need(route)
for (const dir of ['', 'fireline']) {
  const html = fs.readFileSync(need(dir + '/index.html'), 'utf8')
  for (const [, ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^(?:https?:|#)/.test(ref)) continue
    const file = need(
      path.join(ref.startsWith('/') ? '' : dir, ref, ref.endsWith('/') ? 'index.html' : ''),
    )
    if (ref.endsWith('.js')) new Script(fs.readFileSync(file, 'utf8'), { filename: file })
  }
}
for (const [, name] of fs
  .readFileSync(need('fireline/js/assets.js'), 'utf8')
  .matchAll(/"(assets\/[^"]+)"/g))
  need('fireline/' + name)
for (const cue of ['base', 'chart', 'homecoming', 'smoke', 'rescue'])
  need('fireline/music/' + cue + '.mp3')
for (const cue of ['run', 'pass', 'ash', 'caldera'])
  for (const layer of ['', 'Lift', 'Fire']) need('fireline/music/' + cue + layer + '.mp3')
console.log('Channel menu, FIRELINE scripts, art and music present.')
