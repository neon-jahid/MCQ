import { useState } from 'react'
import { AnswerCard } from '../components/Question.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import SetPicker from '../components/SetPicker.jsx'
import { questionsOfSet, setNumbers } from '../lib.js'

export default function Reading({ cat }) {
  const sets = setNumbers(cat.questions)
  const [set, setSet] = useState(sets[0])
  const items = questionsOfSet(cat, set)
  return (
    <>
      <p className="note">Every question of the set with only its correct answer, for quick revision.</p>
      <SetPicker cat={cat} sets={sets} value={set} onChange={setSet} />
      {items.map((item, i) => (
        <div key={`${set}-${i}`}>
          <SectionHeading cat={cat} items={items} index={i} />
          <AnswerCard item={item} number={i + 1} />
        </div>
      ))}
    </>
  )
}
