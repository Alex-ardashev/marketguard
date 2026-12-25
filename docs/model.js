// Short, synthetic English examples. Each group corresponds to one bit in src/main.rt.
const examples = {
  advance: [
    'send a deposit', 'deposit required', 'pay deposit', 'pay in advance', 'advance payment',
    'transfer deposit', 'send money first', 'transfer first', 'bank transfer upfront',
    'pay before viewing', 'pay to reserve', 'deposit to reserve', 'send 100 upfront',
    'pay upfront', 'send 100 to reserve', 'send 100 to hold', 'transfer 100 first',
    'deposit of 100', '100 deposit', 'booking fee', 'reservation fee', 'prepayment required',
    'pay before pickup', 'upfront payment', 'deposit first', 'payment first',
  ],
  urgency: [
    'urgent', 'today only', 'only today', 'leaving Dubai tomorrow', 'must sell today',
    'leaving tonight', 'leaving the country', 'moving tomorrow', 'act fast', 'right now',
    'last chance', 'offer expires', 'ends tonight', 'pay now', 'first to pay',
  ],
  contact: [
    'WhatsApp only', 'only on WhatsApp', 'Telegram only', 'only on Telegram',
    'message me on WhatsApp', 'contact me on Telegram', 'WhatsApp me', 'DM on Instagram',
    'contact me on WhatsApp', 'message me on Telegram', 'Telegram me', 'no platform chat',
    'outside the app', 'off platform', 'email only', 'text me on WhatsApp',
  ],
  unseen: [
    'no viewings', 'no viewing', 'no inspection', 'viewing unavailable', 'cannot view', 'cannot inspect',
    'viewings after payment', 'no test drive', 'no pickup', 'delivery only', 'shipping only',
    'courier only', 'no collection', 'no visits', 'no in person meetings',
  ],
}

// Represent a word by its three-character sequences. This tolerates minor spelling errors.
function wordVector({ word }) {
  if (/^\d/.test(word)) word = '#'
  const padded = '^' + word + '$'
  const grams = new Set()
  for (let i = 0; i < word.length; i++) grams.add(padded.slice(i, i + 3))
  return { initial: word[0], grams }
}

function tokenize(text) {
  return [...text.matchAll(/[a-z]+(?:['’][a-z]+)?|\d+(?:[,.]\d+)*/gi)]
    .map(({ 0: raw, index }) => ({ word: raw.toLowerCase(), start: index, end: index + raw.length }))
    .filter(({ word }) => !['a', 'an', 'the', 'is', 'aed', 'dhs', 'dirhams'].includes(word))
}

const neighbors = Object.entries(examples).flatMap(([label, phrases]) =>
  phrases.map(phrase => ({ label, words: tokenize(phrase).map(wordVector) }))
)

// Mean cosine similarity across aligned words. Require the same initial to
// distinguish pairs such as "available" and "unavailable".
function similarity(words, input, start) {
  let total = 0
  for (let i = 0; i < words.length; i++) {
    const a = words[i], b = input[start + i]
    if (!b || a.initial !== b.initial) return 0
    let shared = 0
    for (const gram of a.grams) if (b.grams.has(gram)) shared++
    if (!shared) return 0
    total += shared / Math.sqrt(a.grams.size * b.grams.size)
  }
  return total / words.length
}

export function detect(text) {
  const hits = {}
  for (const clause of text.split(/[!?;\n]+|[.,](?!\d)|\b(?:but|and)\b/i)) {
    const words = tokenize(clause)
    const input = words.map(wordVector)
    for (let i = 0; i < words.length; i++) {
      const previous = words.slice(Math.max(0, i - 3), i)
      if (previous.some(({ word }) => /^(no|not|never|without|avoid|don['’]t)$/.test(word))) continue
      for (const { label, words: example } of neighbors) {
        const score = similarity(example, input, i)
        if (score >= 0.81 && (!hits[label] || score > hits[label].score)) {
          const end = words[i + example.length - 1].end
          hits[label] = { score, quote: clause.slice(words[i].start, end) }
        }
      }
    }
  }
  return hits
}
