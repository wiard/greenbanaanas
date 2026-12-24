import { verify } from './chain.mjs'

const terrain = document.querySelector('#terrain')
for (let i = 0; i < 48; i++) {
  const path = document.createElementNS(terrain.namespaceURI, 'path')
  const y = 55 + i * 4.65
  const peak = 230 + i * 2.8
  path.setAttribute('d', 'M0 ' + y + ' C140 ' + (y + 60) + ' ' + (peak - 60) + ' ' +
    (y - 65 - 2*i) + ' ' + peak + ' ' + (y - 48) + ' S440 ' + (y + 87) + ' 550 ' + (y + 3))
  path.setAttribute('fill', 'none')
  path.setAttribute('stroke', '#b6ee79')
  path.setAttribute('opacity', (0.12 + 0.6 * Math.sin(i / 48 * Math.PI)).toFixed(2))
  path.setAttribute('stroke-width', i === 24 ? 2 : 0.7)
  terrain.append(path)
}
const status = document.querySelector('#status')
const entries = document.querySelector('#entries')
function add(parent, tag, content, className) {
  const element = document.createElement(tag)
  if (content) element.textContent = content
  if (className) element.className = className
  parent.append(element)
  return element
}
function notice(title, description) {
  const box = add(entries, 'div', '', 'empty')
  add(box, 'h3', title)
  add(box, 'p', description)
}
function day(stamps) {
  const article = add(entries, 'article')
  const date = add(article, 'div', '', 'day')
  const iso = stamps[0].time
  add(date, 'strong', new Date(iso).toLocaleDateString('nl-NL', { dateStyle: 'long', timeZone: 'UTC' }))
  add(date, 'time', iso.slice(11, 16) + ' UTC').dateTime = iso
  add(date, 'small', stamps[0].model)
  const timeline = add(article, 'div')
  for (const stamp of stamps) {
    const stop = add(timeline, 'div', '', 'stop')
    add(stop, 'h3', stamp.network)
    add(stop, 'p', stamp.observation)
    const details = add(stop, 'details')
    add(details, 'summary', 'Vraag en bewijs')
    add(details, 'p', stamp.question + ' ' + stamp.revisit)
    add(details, 'code', stamp.unit + ' ' + stamp.value + ' · ' + stamp.source)
    add(details, 'code', 'Model · ' + stamp.model)
    add(details, 'code', 'SHA-256 · ' + stamp.hash)
    add(details, 'code', 'Vorige · ' + stamp.previous)
    add(details, 'code', 'Ed25519 · ' + stamp.signature)
  }
}
async function load(url) {
  const result = await fetch(url, { cache: 'no-store' })
  if (!result.ok) throw Error('Bestand ontbreekt')
  return result.json()
}
try {
  const [passport, log] = await Promise.all([load('../agents/001.json'), load('./log.json')])
  await verify(passport, log)
  status.textContent = log.length ? '✓ ' + log.length + ' stempels gecontroleerd' : '✓ Paspoort gecontroleerd'
  status.className = 'ok'
  if (!log.length) notice('Nog geen observaties', 'De eerste meting start handmatig. Daarna verschijnt hier elke dag een nieuwe notitie per netwerk.')
  for (let i = log.length; i > 0; i -= 3) day(log.slice(i - 3, i))
} catch {
  status.textContent = 'Controle niet gelukt'
  status.className = 'error'
  notice('Het logboek is niet beschikbaar', 'De browser kon de bestanden of handtekeningen niet controleren. Probeer het later opnieuw met een recente browser.')
}
