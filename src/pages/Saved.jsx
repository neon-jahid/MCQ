import { useState } from 'react'
import { AnswerCard } from '../components/Question.jsx'
import Quiz from '../components/Quiz.jsx'
import { allQuestions, shuffle } from '../lib.js'
import { questionKey, saved, tried } from '../tracker.js'

// #/saved: bookmarked questions, and the ones answered wrong on the last try
export default function Saved({ bank }) {
  const [view, setView] = useState('saved')
  const [quiz, setQuiz] = useState(null)
  const [limit, setLimit] = useState(50)

  // one card per key, even where two model test sets share a question
  const byKey = new Map(allQuestions(bank).map((q) => [questionKey(q), q]))
  const record = tried()
  const items = view === 'saved'
    ? saved().map((k) => byKey.get(k)).filter(Boolean)
    : Object.keys(record).filter((k) => !record[k].ok).map((k) => byKey.get(k)).filter(Boolean)
  const choices = items.filter((q) => q.options)
  const show = (v) => { setView(v); setLimit(50) }

  if (quiz) {
    return (
      <main className="wrap">
        <header className="top"><h1>Revision quiz</h1></header>
        <p className="back"><button className="btn ghost" type="button" onClick={() => setQuiz(null)}>Back to the list</button></p>
        <Quiz items={quiz} onAgain={() => setQuiz(null)} againLabel="Back to the list" />
      </main>
    )
  }

  return (
    <main className="wrap">
      <header className="top">
        <h1>Revision</h1>
        <p className="sub">Kept in this browser only.</p>
      </header>
      <nav className="modes" aria-label="List">
        {[['saved', 'Saved questions'], ['wrong', 'Wrong answers']].map(([v, label]) => (
          <button key={v} type="button" className={view === v ? 'on' : ''} aria-pressed={view === v} onClick={() => show(v)}>{label}</button>
        ))}
      </nav>
      <p className="pick">
        <span>{items.length} {items.length === 1 ? 'question' : 'questions'}</span>
        {choices.length > 0 && <button className="btn" type="button" onClick={() => { setQuiz(shuffle(choices).slice(0, 20)); window.scrollTo(0, 0) }}>Quiz me on these</button>}
      </p>
      {!items.length && <p className="note">{view === 'saved' ? 'Nothing saved yet. Press “☆ Save” on any question.' : 'No wrong answers to revise.'}</p>}
      {items.slice(0, limit).map((item, i) => (
        <div key={questionKey(item)} data-subject={item.subject}><AnswerCard item={item} number={i + 1} /></div>
      ))}
      {items.length > limit && <button className="btn" type="button" onClick={() => setLimit(limit + 50)}>Show more ({items.length - limit} left)</button>}
    </main>
  )
}
