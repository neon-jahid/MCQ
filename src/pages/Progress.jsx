import { useEffect, useState } from 'react'
import { Options, QuestionText } from '../components/Question.jsx'
import UserName from '../components/UserName.jsx'
import { L, allQuestions, questionsOfSet, savedTest, setNumbers } from '../lib.js'
import { clearRecord, days, lastDays, questionKey, record, saveTest, streak, summary, tests, tried } from '../tracker.js'
import { currentUser } from '../users.js'
import './Progress.css'

const shuffle = (list) => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// submitted model tests, read from the saved answers of each set
function modelResults(bank) {
  return bank.categories.flatMap((cat) => setNumbers(cat.questions).flatMap((n) => {
    const st = savedTest(cat, n)
    if (!st?.done) return []
    const Q = questionsOfSet(cat, n)
    const right = Q.filter((q, i) => st.ans[i] === q.answer).length
    const wrong = Object.keys(st.ans).length - right
    return [{ id: `${cat.id}-${n}`, cat, n, right, wrong, total: Q.length, score: right - wrong * cat.test.negative }]
  }))
}

// #/progress: what you have tried, a test made from it, and past scores
export default function Progress({ bank, onUser }) {
  const [all, setAll] = useState(tried)
  const [history, setHistory] = useState(tests)
  const [test, setTest] = useState(null)
  const [size, setSize] = useState(20)
  const [armed, setArmed] = useState(false)

  const refresh = () => { setAll(tried()); setHistory(tests()) }
  const mine = allQuestions(bank).filter((q) => q.options && all[questionKey(q)])
  const missed = mine.filter((q) => !all[questionKey(q)].ok)
  const { total, right, wrong } = summary(all)
  const models = modelResults(bank)
  const me = currentUser()
  const activity = days()
  const week = lastDays(7, activity)
  const most = Math.max(1, ...week.map((d) => d.n))
  const inARow = streak(activity)
  const bySubject = bank.subjects.map((s) => {
    const list = mine.filter((q) => q.subject === s.id)
    return { ...s, n: list.length, right: list.filter((q) => all[questionKey(q)].ok).length }
  }).filter((s) => s.n).sort((a, b) => a.right / a.n - b.right / b.n)
  const count = (pool) => Math.min(size || pool.length, pool.length)
  const start = (pool) => { setTest(shuffle(pool).slice(0, count(pool))); window.scrollTo(0, 0) }

  useEffect(() => {
    if (!armed) return
    const id = setTimeout(() => setArmed(false), 6000)
    return () => clearTimeout(id)
  }, [armed])

  if (test) {
    return (
      <main className="wrap">
        <header className="top"><h1>Warm-up test</h1></header>
        <p className="back"><button className="btn ghost" type="button" onClick={() => setTest(null)}>Back to my progress</button></p>
        <Test items={test} onSubmitted={refresh} onAgain={() => setTest(null)} />
      </main>
    )
  }

  return (
    <main className="wrap">
      <header className="hello">
        {me && <span className="avatar" aria-hidden="true">{[...me][0].toUpperCase()}</span>}
        <div>
          <h1>{me ? `Hello, ${me}` : 'My dashboard'}</h1>
          <p>{inARow > 1 ? `${inARow} days in a row. Keep it going.` : total ? 'Answer at least one question every day to build a streak.' : 'Your practice record shows here.'}</p>
        </div>
      </header>

      {me ? (
        <details className="switch">
          <summary>Change user</summary>
          <div className="panel"><UserName onChange={onUser} /></div>
        </details>
      ) : (
        <section className="panel">
          <h2>What is your name?</h2>
          <UserName onChange={onUser} />
          <p className="sub">No password. Your record stays in this browser, and what you have already done is kept under the first name.</p>
        </section>
      )}

      <dl className="numbers">
        <div><dt>questions tried</dt><dd>{total}</dd></div>
        <div><dt>right, on last try</dt><dd>{total ? `${Math.round((right / total) * 100)}%` : '0%'}</dd></div>
        <div><dt>wrong, to revise</dt><dd>{wrong}</dd></div>
        <div><dt>{inARow === 1 ? 'day in a row' : 'days in a row'}</dt><dd>{inARow}</dd></div>
      </dl>

      {!mine.length ? (
        <section className="panel">
          <h2>Start here</h2>
          <p>Answer a few warm-up questions. Then you can take a test made from them, and see which subject needs work.</p>
          <a className="btn" href="#/">Answer a warm-up question</a>
        </section>
      ) : (
        <>
          <section className="panel">
            <h2>Take a test on your warm-up questions</h2>
            <div className="pick">
              <label htmlFor="testSize">Questions in the test</label>
              <select id="testSize" value={size} onChange={(e) => setSize(+e.target.value)}>
                <option value={10}>Up to 10</option>
                <option value={20}>Up to 20</option>
                <option value={50}>Up to 50</option>
                <option value={0}>All of them</option>
              </select>
            </div>
            <div className="choices">
              {missed.length > 0 && <button className="btn" type="button" onClick={() => start(missed)}>Retry my wrong ones ({count(missed)})</button>}
              <button className={'btn' + (missed.length ? ' ghost' : '')} type="button" onClick={() => start(mine)}>Test everything I tried ({count(mine)})</button>
              <a className="btn ghost" href="#/">Answer more</a>
            </div>
          </section>

          <section className="panel">
            <h2>Answers in the last 7 days</h2>
            <ul className="week">
              {week.map((d) => (
                <li key={d.date.getTime()}>
                  <b>{d.n}</b>
                  <span className="column" aria-hidden="true"><i style={{ height: `${(d.n / most) * 100}%` }} /></span>
                  {d.date.toLocaleDateString('en-GB', { weekday: 'short' })}
                </li>
              ))}
            </ul>
          </section>

          <section className="panel">
            <h2>Subjects, weakest first</h2>
            <ul className="subjects">
              {bySubject.map((x) => (
                <li key={x.id} data-subject={x.id}>
                  <span><b>{x.name}</b> <small>{x.right} of {x.n} right</small></span>
                  <a href={`#/subject/${x.id}`}>Practise</a>
                  <span className="meter" aria-hidden="true"><i style={{ width: `${(x.right / x.n) * 100}%` }} /></span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {history.length > 0 && (
        <section className="panel">
          <h2>Warm-up test scores</h2>
          <div className="tablebox">
            <table className="brk">
              <thead><tr><th>Taken on</th><th>Correct</th><th>Wrong</th><th>Blank</th><th>Score</th></tr></thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.at}><td>{new Date(h.at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</td><td>{h.right}</td><td>{h.wrong}</td><td>{h.blank}</td><td>{h.right}/{h.total}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {models.length > 0 && (
        <section className="panel">
          <h2>Submitted model tests</h2>
          <div className="tablebox">
            <table className="brk">
              <thead><tr><th>Model test</th><th>Correct</th><th>Wrong</th><th>Marks</th></tr></thead>
              <tbody>
                {models.map((m) => (
                  <tr key={m.id}><td><a href={`#/${m.cat.id}/test`}>{m.cat.name}, set {m.n}</a></td><td>{m.right}</td><td>{m.wrong}</td><td>{m.score.toFixed(2)}/{m.total}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {(total > 0 || history.length > 0) && (
        <p>
          <button className={'btn ' + (armed ? 'danger' : 'ghost')} type="button" onClick={() => { if (!armed) return setArmed(true); clearRecord(); setArmed(false); refresh() }}>
            {armed ? 'Confirm: delete my warm-up record' : 'Clear my warm-up record'}
          </button>
        </p>
      )}
    </main>
  )
}

function Test({ items, onSubmitted, onAgain }) {
  const [ans, setAns] = useState({})
  const [done, setDone] = useState(false)
  const answered = Object.keys(ans).length
  const right = items.filter((q, i) => ans[i] === q.answer).length

  const submit = () => {
    items.forEach((q, i) => { if (ans[i] !== undefined) record(q, ans[i] === q.answer) })
    saveTest({ at: Date.now(), total: items.length, right, wrong: answered - right, blank: items.length - answered })
    setDone(true)
    onSubmitted()
    window.scrollTo(0, 0)
  }

  return (
    <>
      {done ? (
        <section id="result" aria-live="polite">
          <h2>Your result</h2>
          <p className="score">{right} <small>out of {items.length}</small></p>
          <p className="sub">{right} correct, {answered - right} wrong, {items.length - answered} blank. No negative marking.</p>
          <button className="btn" type="button" onClick={onAgain}>Take another test</button>
        </section>
      ) : (
        <div className="bar">
          <span className="count">{answered} of {items.length} answered</span>
          <span className="spacer" />
          <button className="btn" type="button" onClick={submit}>Submit test</button>
        </div>
      )}
      {items.map((item, i) => {
        const a = ans[i]
        const k = done ? (a === undefined ? 'skip' : a === item.answer ? 'ok' : 'no') : ''
        return (
          <div key={i} className={'q' + (k ? ' done ' + k : '')} data-subject={item.subject}>
            <QuestionText item={item} number={i + 1} />
            <Options item={item} name={`w${i}`} number={i + 1} picked={a} reveal={done} onPick={(j) => { if (!done) setAns({ ...ans, [i]: j }) }} />
            {done && (
              <p className="verdict">
                <b className={k}>{k === 'ok' ? 'Correct.' : k === 'no' ? 'Wrong.' : 'Not answered.'}</b> Answer: {L[item.answer]}. {item.explanation}{item.unverified && ' (উত্তরটি যাচাই করা যায়নি)'}
              </p>
            )}
          </div>
        )
      })}
    </>
  )
}
