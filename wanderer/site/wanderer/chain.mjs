// The browser and the writer use the same bytes. Only JSON safe integers are allowed.
const utf8 = new TextEncoder()
export const networks = ['Bitcoin', 'Ethereum', 'Solana']
export const genesis = '0'.repeat(64)

export function canonical(value) {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']'
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + canonical(value[k])).join(',') + '}'
  }
  if (typeof value !== 'string' && !Number.isSafeInteger(value)) throw Error('Onverwacht veldtype')
  return JSON.stringify(value)
}

export async function digest(data) {
  const bytes = await crypto.subtle.digest('SHA-256', utf8.encode(canonical(data)))
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('')
}

export function message(kind, hash) {
  return utf8.encode('greenbanaanas/001/v1/' + kind + '/' + hash)
}

function decode(base64) {
  const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0))
  if (btoa(String.fromCharCode(...bytes)) !== base64) throw Error('Ongeldige codering')
  return bytes
}

export async function verify(passport, log) {
  const { signature, ...identity } = passport
  const key = await crypto.subtle.importKey('raw', decode(identity.publicKey), 'Ed25519', false, ['verify'])
  const valid = (kind, hash, sig) => crypto.subtle.verify('Ed25519', key, decode(sig), message(kind, hash))
  if (identity.name !== 'BANANA-0001' || identity.archetype !== 'The Wanderer' ||
      !await valid('passport', await digest(identity), signature)) throw Error('Ongeldig paspoort')
  if (!Array.isArray(log) || log.length !== identity.count || log.length % 3) throw Error('Onvolledig dagboek')
  let previous = genesis
  let lastDay = ''
  for (const [i, stamp] of log.entries()) {
    const { hash, signature, ...data } = stamp
    const day = data.time.slice(0, 10)
    if (data.previous !== previous || data.network !== networks[i % 3] ||
        (i % 3 ? data.time !== log[i-1].time : day <= lastDay) ||
        !data.model || !data.observation || hash !== await digest(data) ||
        !await valid('stamp', hash, signature)) throw Error('Ongeldige stempel ' + (i + 1))
    previous = hash
    lastDay = day
  }
  if (identity.head !== previous) throw Error('Keten wijkt af van het paspoort')
  return previous
}
