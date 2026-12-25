import { test } from 'node:test'
import assert from 'node:assert/strict'
import { evaluate, inspect } from './docs/check.js'

function analyze(...inputs) {
  return evaluate(inspect(...inputs).map(sign => sign.on))
}

test('all 32 outcomes have the expected sum and band, and adding a sign increases the score', () => {
  const weights = [30, 30, 15, 10, 15]
  for (let mask = 0; mask < 32; mask++) {
    const flags = weights.map((_, i) => Boolean(mask & (1 << i)))
    const points = weights.reduce((sum, weight, i) => flags[i] ? sum + weight : sum, 0)
    assert.deepEqual(evaluate(flags), [points, points < 30 ? 0 : points < 60 ? 1 : 2])
    for (const [i, on] of flags.entries()) {
      if (!on) assert.equal(evaluate(flags.with(i, true))[0], points + weights[i])
    }
  }
})

test('only two positive prices can trigger the discount, including exactly 40% off', () => {
  for (const pair of [[0, 100], [100, 0], [100], [], [60.01, 100], [99, 50]]) {
    assert.equal(inspect('', ...pair)[1].on, false)
  }
  for (const pair of [[60, 100], [0.09, 0.15], [1999, 4000]]) {
    assert.equal(inspect('', ...pair)[1].on, true)
  }
})

test('the text model preserves evidence and counts each sign once', () => {
  const ad = 'Urgent! Send AED 1,000.50 to hold. Pay in advance. No inspection. Telegram only.'
  assert.deepEqual(analyze(ad, 1100, 2300), [100, 2])
  assert.deepEqual(analyze(ad + ' ' + ad, 1100, 2300), [100, 2])
  assert.equal(inspect(ad)[0].note, '“Send AED 1,000.50 to hold”')
  assert.deepEqual(analyze('Telegram ONLY. Urgent! Urgent!'), [25, 0])
  assert.deepEqual(analyze('Send a depositt, please.'), [30, 1])
})

test('ordinary wording and negated requests do not add points', () => {
  for (const text of [
    '', 'No deposit required. Viewing available. Pay on delivery.',
    'No advance payment. We are not leaving Dubai tomorrow.',
    'No need to send a deposit. You can try it first.',
    'Not urgent. Cash only. Pickup in Dubai Marina.', 'WhatsApp available, or use this chat.',
  ]) assert.deepEqual(analyze(text), [0, 0], text)
})

test('independent phrases give the same result in either order', () => {
  const clauses = ['No viewing', 'I need a reservation fee', 'Please contact me on WhatsApp']
  assert.deepEqual(analyze(clauses.join('. ')), [55, 1])
  assert.deepEqual(analyze(clauses.reverse().join('. ')), [55, 1])
})
