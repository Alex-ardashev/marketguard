import { signs, inspect, evaluate } from './check.js'

const samples = {
  phone: ['iPhone 17 Pro Max, brand new in box. Leaving Dubai tomorrow. Send AED 200 to reserve. WhatsApp only.', 1200, 3200],
  apartment: ['Furnished studio in JVC, close to the park. Rent includes utilities. No viewings until you pay a deposit.', 4900, 5200],
  sofa: ['Two-seat sofa in sage green. Small mark on one arm. Try it before you buy. Cash on pickup, no deposit required.', 700, 800],
}

const get = id => document.getElementById(id)
const listing = get('listing')
const asking = get('asking')
const typical = get('typical')
const buttons = document.querySelectorAll('[data-example]')
const rows = signs.map(([key, title], i) => {
  const row = document.createElement('label')
  row.innerHTML = '<input type="checkbox"><span><strong></strong><small></small></span><b></b>'
  row.querySelector('strong').textContent = title
  const box = row.querySelector('input')
  box.setAttribute('aria-label', title)
  box.setAttribute('aria-describedby', key)
  const note = row.querySelector('small')
  note.id = key
  const points = row.querySelector('b')
  const weight = evaluate(signs.map((_, j) => i === j))[0]
  box.onchange = render
  get('signs').append(row)
  return { box, note, points, weight }
})

let detected
let example
function render() {
  const flags = rows.map(row => row.box.checked)
  const changed = flags.some((flag, i) => flag !== detected[i].on)
  const empty = !listing.value.trim() && !flags.some(Boolean) && !changed
  const [points, band] = evaluate(flags)
  get('score').textContent = empty ? '–' : points
  get('band').textContent = empty ? 'Add text' : ['Few signs', 'Review', 'High concern'][band]
  document.querySelector('.paper').dataset.level = empty ? '' : band
  get('fill').style.width = points + '%'
  get('reset').hidden = !changed
  get('guide').textContent = changed ? 'Manual changes apply until you edit an input.' : 'Change a check to test the score.'
  rows.forEach(({ box, note, points, weight }, i) => {
    note.textContent = box.checked !== detected[i].on ? 'Manual change' : detected[i].note
    points.textContent = box.checked ? '+' + weight : '—'
  })
}

function check() {
  const valid = asking.validity.valid && typical.validity.valid
  get('price-hint').textContent = valid ? 'Use a similar item or rental for the typical price.' :
    'Enter positive prices up to AED 999,999,999 with at most two decimals.'
  get('price-hint').classList.toggle('error', !valid)
  detected = inspect(listing.value, valid ? asking.valueAsNumber : 0, typical.valueAsNumber)
  rows.forEach(({ box }, i) => { box.checked = detected[i].on })
  buttons.forEach(button => button.setAttribute('aria-pressed', button.dataset.example === example))
  render()
}

function load(name) {
  example = name
  const [text, price, reference] = samples[name] ?? ['', '', '']
  listing.value = text
  asking.value = price
  typical.value = reference
  check()
}

buttons.forEach(button => { button.onclick = () => load(button.dataset.example) })
get('clear').onclick = () => { load(); listing.focus() }
get('reset').onclick = check
document.querySelector('.editor').oninput = event => {
  // Keep the example prices for edits to the same item, never for a new ad.
  if (example && event.target === listing) {
    const title = samples[example][0].split('.')[0]
    const replaced = event.inputType === 'insertFromPaste' || listing.value === event.data
    if (!listing.value.trim() || (replaced && !listing.value.startsWith(title))) {
      asking.value = typical.value = ''
    }
  }
  example = undefined
  check()
}

const dialog = document.querySelector('dialog')
get('about').onclick = () => dialog.showModal()
get('close').onclick = () => dialog.close()
dialog.onclick = event => { if (event.target === dialog) dialog.close() }
load('phone')
