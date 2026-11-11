import { useState } from 'react'
import { formatYield } from '../lib/api.js'
export default function ProfitCalculator({ yieldTpha }) {
  const [inputs, setInputs] = useState({ area: '', price: '', cost: '' })
  const valid = Object.values(inputs).every(value => value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0)
  const production = Number(yieldTpha) * Number(inputs.area)
  const revenue = production * Number(inputs.price)
  const profit = revenue - Number(inputs.cost)
  return <section className="card"><h3>Plan your potential return</h3><p className="muted small">A scenario based on your estimate and your own prices. Costs are the total for the whole field.</p><div className="calculator-fields">{[['area', 'Area (hectares)'], ['price', 'Sale price (₹ / tonne)'], ['cost', 'Total costs (₹)']].map(([name,label]) => <label key={name}>{label}<input type="number" min="0" step="any" value={inputs[name]} onChange={e => setInputs({ ...inputs, [name]: e.target.value })} /></label>)}</div>{valid && <div role="status" className="calculator-results"><p>Estimated production <strong>{formatYield(production)} tonnes</strong></p><p>Estimated revenue <strong>₹{formatYield(revenue)}</strong></p><p>Estimated profit <strong>₹{formatYield(profit)}</strong></p></div>}</section>
}
