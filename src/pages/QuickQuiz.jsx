import { useState } from 'react'
import Quiz from '../components/Quiz.jsx'
import { allQuestions, shuffle } from '../lib.js'

// #/quiz: random questions from any subject and exam
export default function QuickQuiz({ bank }) {
  const [subject, setSubject] = useState('')
  const [exam, setExam] = useState('')
  const [size, setSize] = useState(20)
  const [items, setItems] = useState(null)

  const pool = allQuestions(bank).filter((q) => q.options && (!subject || q.subject === subject) && (!exam || q.category === exam))
  const start = () => { setItems(shuffle(pool).slice(0, size)); window.scrollTo(0, 0) }

  if (items) {
    return (
      <main className="wrap">
        <header className="top"><h1>Quick quiz</h1></header>
        <p className="back"><button className="btn ghost" type="button" onClick={() => setItems(null)}>Change quiz</button></p>
        <Quiz items={items} onAgain={() => setItems(null)} againLabel="Take another quiz" />
      </main>
    )
  }

  return (
    <main className="wrap">
      <header className="top">
        <h1>Quick quiz</h1>
        <p className="sub">Random questions, no time limit and no negative marking.</p>
      </header>
      <div className="pick stack">
        <select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Subject">
          <option value="">All subjects</option>
          {bank.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={exam} onChange={(e) => setExam(e.target.value)} aria-label="Exam">
          <option value="">All exams</option>
          {bank.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={size} onChange={(e) => setSize(+e.target.value)} aria-label="Number of questions">
          {[10, 20, 50, 100].map((n) => <option key={n} value={n}>{n} questions</option>)}
        </select>
      </div>
      {pool.length
        ? <button className="btn" type="button" onClick={start}>Start quiz</button>
        : <p className="note">No multiple-choice questions match. Choose another subject or exam.</p>}
    </main>
  )
}
