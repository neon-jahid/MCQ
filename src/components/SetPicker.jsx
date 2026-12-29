import { questionsOfSet } from '../lib.js'

export default function SetPicker({ cat, sets, value, onChange, hint }) {
  return (
    <p className="pick">
      <label htmlFor="setSel">Question set</label>
      <select id="setSel" value={value} onChange={(e) => onChange(+e.target.value)}>
        {sets.map((n) => <option key={n} value={n}>Set {n} ({questionsOfSet(cat, n).length} questions)</option>)}
      </select>
      {hint && <span>{hint}</span>}
    </p>
  )
}
