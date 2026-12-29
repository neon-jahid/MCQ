import { sectionOf } from '../lib.js'

export default function SectionHeading({ cat, items, index }) {
  const s = sectionOf(cat, items[index])
  if (index > 0 && sectionOf(cat, items[index - 1]) === s) return null
  return <h2 className="sec" id={'sec-' + s.id} data-subject={s.subjects[0]}>{s.name}<span>{s.description}</span></h2>
}
