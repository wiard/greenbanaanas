import test from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync } from 'node:crypto'
import { initial, observe, check } from './observe.mjs'
import { digest, networks } from './site/wanderer/chain.mjs'

const key = generateKeyPairSync('ed25519').privateKey
const read = async () => networks.map((network, i) => ({ network, value: 100 + i, unit: 'test', source: 'fixture' }))
const ask = async ({ measurements }) => ({
  model: 'test-v1', notes: Object.fromEntries(measurements.map(({ network, value }) =>
    [network, { observation: 'Ik lees ' + value + '. Dit is een test.', question: 'Hoger?', revisit: 'Controleer de teller.' }]))
})
const today = '2026-01-01T10:00:00.000Z'
const tomorrow = '2026-01-02T10:00:00.000Z'
const first = await observe(await initial(key), () => key, read, ask, today)

test('daglimiet voorkomt ook een tweede API-aanroep', async () => {
  assert.equal(await observe(first, assert.fail, assert.fail, assert.fail, today), first)
})
test('wissel van model met behoud van geheugen en identiteit', async () => {
  const next = await observe(first, () => key, read, async input => {
    assert.equal(input.memory.previous[1].observation, first.log[1].observation)
    assert.equal(input.memory.previous[2].question, first.log[2].question)
    assert.equal(input.memory.previous[0].revisit, first.log[0].revisit)
    return { ...await ask(input), model: 'test-v2' }
  }, tomorrow)
  await check(next)
  assert.equal(next.passport.publicKey, first.passport.publicKey)
  assert.equal(next.log[3].previous, first.passport.head)
  assert.deepEqual(next.log.map(e => e.model), Array(3).fill('test-v1').concat(Array(3).fill('test-v2')))
})
test('wijziging, herschikking, inkorten en vervalst geheugen worden geweigerd', async () => {
  for (const edit of [
    s => { s.log[0].observation += '!!' }, s => { s.log[1].model = 'ander' },
    s => s.log.reverse(), s => s.log.pop(), s => { s.passport.count = 1 },
    s => { s.memory.previous[0].question = 'anders' }, s => { s.log[2].signature = s.log[0].signature }
  ]) {
    const copy = structuredClone(first)
    edit(copy)
    await assert.rejects(check(copy))
  }
})
test('herberekende hash zonder handtekening wordt geweigerd', async () => {
  const copy = structuredClone(first)
  const { signature, hash, ...data } = copy.log[0]
  data.value++
  copy.log[0] = { ...data, hash: await digest(data), signature }
  await assert.rejects(check(copy), /stempel 1/)
})
test('geen gedeeltelijke update na bronfout, verkeerde sleutel of ongeldige tekst', async () => {
  await assert.rejects(observe(first, () => key, () => { throw Error('bronfout') }, assert.fail, tomorrow), /bronfout/)
  await assert.rejects(observe(first, () => generateKeyPairSync('ed25519').privateKey, assert.fail, assert.fail, tomorrow), /sleutel/)
  await assert.rejects(observe(first, () => key, read, async input => {
    const result = await ask(input)
    result.notes.Solana.observation = 'Verzonnen.'
    return result
  }, tomorrow), /Solana/)
  await check(first)
  assert.equal(first.log.length, 3)
})
