import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { AnswerCard } from '../components/Question.jsx'
import { allQuestions } from '../lib.js'

// same spelling for both sides: case, curly quotes and Bangla digits do not matter
const plain = (s) => s.normalize('NFC').toLowerCase()
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
  .replace(/[০-৯]/g, (d) => d.charCodeAt(0) - 0x9e6)

// search across every exam and subject. the words stay in the address: #/search/<words>
export default function Search({ bank, start = '' }) {
  const [find, setFind] = useState(start)
  const [subject, setSubject] = useState('')
  const [exam, setExam] = useState('')
  const [limit, setLimit] = useState(50)
  const words = plain(useDeferredValue(find)).split(/\s+/).filter(Boolean)

  // replaceState does not add a history entry for each letter typed
  useEffect(() => {
    history.replaceState(null, '', '#/search' + (find ? '/' + encodeURIComponent(find) : ''))
  }, [find])

  const all = useMemo(() => allQuestions(bank).map((item) => ({
    item,
    text: plain([item.q, ...(item.options || []), item.answerText, item.explanation, item.topic, item.source].filter(Boolean).join(' ')),
  })), [bank])

  // every word has to be somewhere in the question; matches in the question line come first
  const found = words.length
    ? all.filter(({ item, text }) => (!subject || item.subject === subject) && (!exam || item.category === exam) && words.every((w) => text.includes(w)))
      .map(({ item }) => ({ item, rank: words.every((w) => plain(item.q).includes(w)) ? 0 : 1 }))
      .sort((a, b) => a.rank - b.rank)
    : []

  const change = (set) => (e) => { set(e.target.value); setLimit(50) }
  const name = (list, id) => list.find((x) => x.id === id)?.name

  return (
    <main className="wrap">
      <header className="top">
        <h1>Search questions</h1>
        <p className="sub">Search {all.length.toLocaleString('en-US')} questions by any word in the question, answer, topic or exam name.</p>
      </header>
      <input className="search" type="search" autoFocus value={find} onChange={change(setFind)} placeholder="Type in Bangla or English" aria-label="Search questions" />
      <p className="pick">
        <select value={subject} onChange={change(setSubject)} aria-label="Subject">
          <option value="">All subjects</option>
          {bank.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={exam} onChange={change(setExam)} aria-label="Exam">
          <option value="">All exams</option>
          {bank.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {words.length > 0 && <span role="status">{found.length.toLocaleString('en-US')} found</span>}
      </p>
      {words.length > 0 && !found.length && <p className="note">Nothing matches. Try a shorter word, or choose all subjects and exams.</p>}
      {found.slice(0, limit).map(({ item }, i) => (
        <div key={`${item.category}|${item.q}|${item.answerText ?? item.options[item.answer]}|${item.set ?? ''}`} data-subject={item.subject}>
          <p className="where">{name(bank.categories, item.category)} · {name(bank.subjects, item.subject)}</p>
          <AnswerCard item={item} number={i + 1} />
        </div>
      ))}
      {found.length > limit && (
        <button className="btn" type="button" onClick={() => setLimit(limit + 50)}>Show more ({(found.length - limit).toLocaleString('en-US')} left)</button>
      )}
    </main>
  )
}
