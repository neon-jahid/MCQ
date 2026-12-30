import { useEffect, useRef, useState } from 'react'
import { Options, QuestionText } from '../components/Question.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import SetPicker from '../components/SetPicker.jsx'
import { record } from '../tracker.js'
import { L, baseKey, keyOf, questionsOfSet, read, savedTest, sectionOf, setNumbers, write } from '../lib.js'

const fresh = () => ({ ans: {}, start: 0, done: false, used: 0 })
const fmt = (t) => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')

const load = (cat, n) => savedTest(cat, n) || fresh()

export default function ModelTest({ cat }) {
  const sets = setNumbers(cat.questions)
  const [set, setSet] = useState(() => {
    const n = +read(baseKey(cat) + '-current')
    return sets.includes(n) ? n : sets[0]
  })
  const [st, setSt] = useState(() => load(cat, set))
  const [now, setNow] = useState(() => Date.now())
  const [armed, setArmed] = useState(0)
  const resultRef = useRef(null)

  const Q = questionsOfSet(cat, set)
  const submitted = useRef(false) // set on submit, so reopening an old result is not counted again
  const { minutes, negative, note } = cat.test
  const total = minutes * 60

  useEffect(() => { write(keyOf(cat, set), JSON.stringify(st)) }, [cat, set, st])

  const left = st.done
    ? Math.max(0, total - st.used)
    : st.start ? Math.max(0, total - Math.floor((now - st.start) / 1000)) : total

  useEffect(() => {
    if (!st.done || !submitted.current) return
    submitted.current = false
    Q.forEach((q, i) => { if (st.ans[i] !== undefined) record(q, st.ans[i] === q.answer) })
  }, [st.done])

  const finish = () => {
    submitted.current = true
    setSt((cur) => {
      if (cur.done) return cur
      const used = cur.start ? Math.min(total, Math.floor((Date.now() - cur.start) / 1000)) : 0
      return { ...cur, done: true, used }
    })
    setArmed(0)
    setTimeout(() => resultRef.current?.scrollIntoView({ block: 'start' }), 0)
  }

  // ticking clock; auto-submit when time is up
  useEffect(() => {
    if (!st.start || st.done) return
    const tick = () => {
      const t = Date.now()
      setNow(t)
      if (t - st.start >= total * 1000) finish()
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [st.start, st.done])

  // reset the "confirm submit" state after 6 s
  useEffect(() => {
    if (!armed) return
    const id = setTimeout(() => setArmed(0), 6000)
    return () => clearTimeout(id)
  }, [armed])

  const startTimer = () => {
    if (st.done || st.start) return
    const t = Date.now()
    setNow(t)
    setSt({ ...st, start: t })
  }

  const openSet = (n) => {
    setSet(n)
    setSt(load(cat, n))
    setArmed(0)
    setNow(Date.now())
    write(baseKey(cat) + '-current', n)
    window.scrollTo(0, 0)
  }

  const pick = (i, j) => {
    if (st.done) return
    const ans = { ...st.ans }
    if (ans[i] === j) delete ans[i]; else ans[i] = j // click same bubble again to clear
    const start = st.start || Date.now()
    if (!st.start) setNow(start)
    setSt({ ...st, ans, start })
    setArmed(0)
  }

  const onSubmit = () => {
    if (armed && Date.now() - armed < 6000) return finish()
    setArmed(Date.now())
  }

  const retake = () => {
    setSt(fresh())
    setArmed(0)
    window.scrollTo(0, 0)
  }

  const answered = Object.keys(st.ans).length
  const present = cat.sections.filter((s) => Q.some((q) => sectionOf(cat, q) === s))

  return (
    <>
      <div className="bar">
        <span className={'clock' + (!st.done && left < 300 ? ' low' : '')} aria-label="Time remaining">{fmt(left)}</span>
        <span className="count">Set {set}: {answered} of {Q.length} answered</span>
        <span className="spacer" />
        {!st.done && !st.start && <button className="btn ghost" type="button" onClick={startTimer}>Start timer</button>}
        {!st.done && (
          <button className={'btn' + (armed ? ' danger' : '')} type="button" onClick={onSubmit}>
            {armed ? `Confirm submit (${Q.length - answered} blank)` : 'Submit test'}
          </button>
        )}
      </div>

      <ul className="rules">
        <li><b>{Q.length} questions</b><span>1 mark each</span></li>
        <li><b>{minutes} minutes</b><span>starts with your first answer</span></li>
        <li><b>−{negative}</b><span>for each wrong answer</span></li>
        <li><b>0</b><span>for a blank answer</span></li>
      </ul>
      {note && <p className="note">{note}</p>}
      <SetPicker cat={cat} sets={sets} value={set} onChange={openSet} hint="Each set keeps its own answers and timer." />
      <nav className="secs" aria-label="Sections">
        {present.map((s) => (
          <button key={s.id} type="button" onClick={() => document.getElementById('sec-' + s.id)?.scrollIntoView()}>
            {s.name} ({Q.filter((q) => sectionOf(cat, q) === s).length})
          </button>
        ))}
      </nav>

      {st.done && <Result ref={resultRef} cat={cat} Q={Q} st={st} set={set} onRetake={retake} />}

      {Q.map((item, i) => {
        const a = st.ans[i]
        const k = st.done ? (a === undefined ? 'skip' : a === item.answer ? 'ok' : 'no') : ''
        return (
          <div key={`${set}-${i}`}>
            <SectionHeading cat={cat} items={Q} index={i} />
            <div className={'q' + (k ? ' done ' + k : '')}>
              <QuestionText item={item} number={i + 1} />
              <Options item={item} name={`q${i}`} number={i + 1} picked={a} reveal={st.done} onPick={(j) => pick(i, j)} />
              {st.done && (
                <p className="verdict">
                  <b className={k}>{k === 'ok' ? 'Correct, +1.' : k === 'no' ? `Wrong, −${negative}.` : 'Not answered, 0.'}</b>{' '}
                  Answer: {L[item.answer]}. {item.explanation}{item.unverified && ' (উত্তরটি যাচাই করা যায়নি)'}
                </p>
              )}
            </div>
          </div>
        )
      })}
    </>
  )
}

function Result({ ref, cat, Q, st, set, onRetake }) {
  const { negative } = cat.test
  const rows = cat.sections.map((s) => ({ id: s.id, n: s.name, c: 0, w: 0, b: 0 }))
  Q.forEach((q, i) => {
    const a = st.ans[i], r = rows.find((x) => x.id === sectionOf(cat, q).id)
    if (a === undefined) r.b++; else if (a === q.answer) r.c++; else r.w++
  })
  const C = rows.reduce((x, r) => x + r.c, 0)
  const W = rows.reduce((x, r) => x + r.w, 0)
  const B = rows.reduce((x, r) => x + r.b, 0)
  const m = Math.floor(st.used / 60), s = st.used % 60
  return (
    <section id="result" ref={ref} aria-live="polite">
      <h2>Your result for Set {set}</h2>
      <p className="score">{(C - W * negative).toFixed(2)} <small>out of {Q.length}</small></p>
      <p className="sub">{C} correct, {W} wrong (−{(W * negative).toFixed(2)}), {B} blank. Time used: {m} min {s} s.</p>
      <div className="tablebox">
        <table className="brk">
          <thead><tr><th>Section</th><th>Correct</th><th>Wrong</th><th>Blank</th><th>Marks</th></tr></thead>
          <tbody>
            {rows.filter((r) => r.c + r.w + r.b).map((r) => (
              <tr key={r.id}><td>{r.n}</td><td>{r.c}</td><td>{r.w}</td><td>{r.b}</td><td>{(r.c - r.w * negative).toFixed(2)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="sub">The answer key now shows under every question.</p>
      <button className="btn ghost" type="button" onClick={onRetake}>Clear answers and retake this set</button>
    </section>
  )
}
