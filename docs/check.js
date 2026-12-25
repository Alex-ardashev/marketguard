import { detect } from './model.js'
import { outcomes } from './outcomes.js'

// Order matches the bit positions in the Rattle exporter.
export const signs = [
  ['advance', 'Advance payment'],
  ['discount', 'Low asking price'],
  ['urgency', 'Time pressure'],
  ['contact', 'Off-platform contact'],
  ['unseen', 'No in-person check'],
]

export function inspect(text, asking, typical) {
  const hits = detect(text)
  // Compare integer fils so decimal prices work at the 40% boundary.
  const price = Math.round(asking * 100)
  const reference = Math.round(typical * 100)
  const comparable = price > 0 && reference > 0
  const discount = comparable && price * 5 <= reference * 3
  const percent = Math.floor(1000 * (reference - price) / reference) / 10
  const comparison = !comparable ? 'Add both prices to compare' :
    price >= reference ? 'At or above the typical price' :
    (percent || '<0.1') + '% below the typical price'
  return signs.map(([key]) => key === 'discount'
    ? { on: discount, note: comparison }
    : { on: !!hits[key], note: hits[key] ? '“' + hits[key].quote + '”' : 'No match' })
}

export function evaluate(flags) {
  const mask = flags.reduce((n, on, i) => on ? n | (1 << i) : n, 0)
  return outcomes[mask]
}
