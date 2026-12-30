import { useState } from 'react'
import { AnswerCard, Options, QuestionText, RevealCard } from '../components/Question.jsx'
import { L } from '../lib.js'
import { record } from '../tracker.js'

// no subject/topic in the address: show the topic list. otherwise show that topic.
export default function Study({ cat, base, subject, topic }) {
  return topic
    ? <Topic key={subject + topic} cat={cat} base={base} subject={subject} topic={topic} />
    : <TopicList cat={cat} base={base} />
}

function TopicList({ cat, base }) {
  const [find, setFind] = useState('')
  if (!cat.questions.length) return <p className="note">No questions here yet.</p>
  const want = find.trim().toLowerCase()
  const sections = cat.subjects.map((s) => {
    const counts = new Map()
    cat.questions.forEach((q) => {
      if (q.subject !== s.id) return
      const t = q.topic || 'Other'
      counts.set(t, (counts.get(t) || 0) + 1)
    })
    const shown = [...counts].filter(([t]) => (s.name + ' ' + t).toLowerCase().includes(want))
    if (!shown.length) return null
    const most = Math.max(...counts.values())
    const total = [...counts.values()].reduce((a, b) => a + b, 0)
    return (
      <section key={s.id} data-subject={s.id}>
        <h2 className="sec">{s.name}<span>{counts.size} topics, {total.toLocaleString('en-US')} questions</span></h2>
        <ul className="topics">
          {shown.sort((a, b) => b[1] - a[1]).map(([t, n]) => (
            <li key={t}>
              <a href={`${base}/${s.id}/${encodeURIComponent(t)}`}>
                <span>{t}</span><b>{n}</b>
                <i aria-hidden="true" style={{ '--share': `${(n / most) * 100}%` }} />
              </a>
            </li>
          ))}
        </ul>
      </section>
    )
  }).filter(Boolean)
  return (
    <>
      <input className="search" type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search topics" aria-label="Search topics" />
      {sections.length ? sections : <p className="note">No topic matches “{find}”. Try a shorter word.</p>}
    </>
  )
}

function Topic({ cat, base, subject, topic }) {
  const [practice, setPractice] = useState(false)
  const [picks, setPicks] = useState({})
  const [limit, setLimit] = useState(100)
  const [find, setFind] = useState('')
  const items = cat.questions.filter((q) => q.subject === subject && (q.topic || 'Other') === topic)
  const pick = (i, j) => {
    if (picks[i] !== undefined) return
    record(items[i], items[i].answer === j)
    setPicks({ ...picks, [i]: j })
  }
  const done = Object.keys(picks).length
  const correct = Object.entries(picks).filter(([i, j]) => items[i].answer === j).length
  const want = find.trim().toLowerCase()
  const found = items.map((item, i) => ({ item, i }))
    .filter(({ item }) => !want || [item.q, item.answerText, ...(item.options || [])].join(' ').toLowerCase().includes(want))

  return (
    <div data-subject={subject}>
      <p className="back"><a href={base}>← All topics</a></p>
      <h2 className="sec">{topic}<span>{items.length} questions</span></h2>
      <nav className="modes" aria-label="Study style">
        <button type="button" className={practice ? '' : 'on'} aria-pressed={!practice} onClick={() => setPractice(false)}>Read</button>
        <button type="button" className={practice ? 'on' : ''} aria-pressed={practice} onClick={() => setPractice(true)}>Practice</button>
      </nav>
      {items.length > 10 && (
        <input className="search" type="search" value={find} onChange={(e) => { setFind(e.target.value); setLimit(100) }} placeholder="Search in this topic" aria-label="Search in this topic" />
      )}
      {want && <p className="pick">{found.length} of {items.length} questions match</p>}
      {practice && (
        <p className="pick">
          <span>{correct} correct out of {done} answered</span>
          {done > 0 && <button className="btn ghost" type="button" onClick={() => setPicks({})}>Start again</button>}
        </p>
      )}
      {!items.length && <p className="note">No questions under this topic.</p>}
      {found.slice(0, limit).map(({ item, i }) => {
        if (!practice) return <AnswerCard key={i} item={item} number={i + 1} />
        if (!item.options) return <RevealCard key={i} item={item} number={i + 1} />
        const a = picks[i]
        const seen = a !== undefined
        const k = !seen ? '' : a === item.answer ? 'ok' : 'no'
        return (
          <div key={i} className={'q' + (seen ? ' done ' + k : '')}>
            <QuestionText item={item} number={i + 1} />
            <Options item={item} name={`s${i}`} number={i + 1} picked={a} reveal={seen} onPick={(j) => pick(i, j)} />
            {seen && (
              <p className="verdict">
                <b className={k}>{k === 'ok' ? 'Correct.' : 'Wrong.'}</b> Answer: {L[item.answer]}. {item.explanation}{item.unverified && ' (উত্তরটি যাচাই করা যায়নি)'}
              </p>
            )}
          </div>
        )
      })}
      {found.length > limit && (
        <button className="btn" type="button" onClick={() => setLimit(limit + 100)}>Show more ({found.length - limit} left)</button>
      )}
    </div>
  )
}
