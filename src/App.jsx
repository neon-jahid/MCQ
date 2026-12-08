import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const SECTIONS = [
  ['ict', 'ICT', 'Data structures, digital logic, algorithms, programming, DBMS, web, networking, OS, security, fintech, CBDC, data centre, cloud'],
  ['iqmath', 'IQ and Mathematics', 'Quantitative and analytical ability'],
  ['english', 'English', 'Language'],
]
const TOTAL = 3600
const KEY = 'bbad2026-ict-model-test-v2'
const L = 'ABCD'
const SETS = Array.from({ length: 10 }, (_, i) => i + 1)

const keyOf = (n) => (n === 1 ? KEY : KEY + '-s' + n)
const fresh = () => ({ ans: {}, start: 0, done: false, used: 0 })
function load(n) {
  try {
    const j = JSON.parse(localStorage.getItem(keyOf(n)))
    if (j && j.ans) return j
  } catch { /* ignore */ }
  return fresh()
}
function save(n, st) {
  try { localStorage.setItem(keyOf(n), JSON.stringify(st)) } catch { /* ignore */ }
}
function initialSet() {
  let n = 1
  try { n = +localStorage.getItem(KEY + '-current') || 1 } catch { /* ignore */ }
  return n >= 1 && n <= 10 ? n : 1
}
const fmt = (t) => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')

export default function App() {
  const [all, setAll] = useState(null)
  const [error, setError] = useState(false)
  const [set, setSet] = useState(initialSet)
  const [st, setSt] = useState(() => load(initialSet()))
  const [now, setNow] = useState(() => Date.now())
  const [armed, setArmed] = useState(0)
  const [mode, setMode] = useState(() => {
    try { return localStorage.getItem(KEY + '-mode') === 'reading' ? 'reading' : 'exam' } catch { return 'exam' }
  })
  const reading = mode === 'reading'
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem(KEY + '-theme') || 'auto' } catch { return 'auto' }
  })
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', theme)
    try { localStorage.setItem(KEY + '-theme', theme) } catch { /* ignore */ }
  }, [theme])
  const switchMode = (m) => {
    setMode(m)
    try { localStorage.setItem(KEY + '-mode', m) } catch { /* ignore */ }
    window.scrollTo(0, 0)
  }
  const resultRef = useRef(null)

  useEffect(() => {
    fetch(import.meta.env.BASE_URL + 'questions.json')
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then(setAll)
      .catch(() => setError(true))
  }, [])

  const Q = useMemo(() => (all ? all.filter((r) => r[0] === set).map((r) => r.slice(1)) : []), [all, set])

  const update = setSt
  useEffect(() => { save(set, st) }, [set, st])

  const left = st.done
    ? Math.max(0, TOTAL - st.used)
    : st.start ? Math.max(0, TOTAL - Math.floor((now - st.start) / 1000)) : TOTAL

  const finish = () => {
    setSt((cur) => {
      if (cur.done) return cur
      const used = cur.start ? Math.min(TOTAL, Math.floor((Date.now() - cur.start) / 1000)) : 0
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
      if (t - st.start >= TOTAL * 1000) finish()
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
    if (st.done || !Q.length || st.start) return
    const t = Date.now()
    setNow(t)
    update({ ...st, start: t })
  }

  const openSet = (n) => {
    setSet(n)
    setSt(load(n))
    setArmed(0)
    setNow(Date.now())
    try { localStorage.setItem(KEY + '-current', n) } catch { /* ignore */ }
    window.scrollTo(0, 0)
  }

  const pick = (i, j) => {
    if (st.done) return
    const ans = { ...st.ans }
    if (ans[i] === j) delete ans[i]; else ans[i] = j // click same bubble again to clear
    const start = st.start || Date.now()
    if (!st.start) setNow(start)
    update({ ...st, ans, start })
    setArmed(0)
  }

  const onSubmit = () => {
    if (!Q.length) return
    if (armed && Date.now() - armed < 6000) return finish()
    setArmed(Date.now())
  }

  const retake = () => {
    update(fresh())
    setArmed(0)
    window.scrollTo(0, 0)
  }

  const answered = Object.keys(st.ans).length

  return (
    <>
      <div className="bar"><div className="wrap">
        {reading ? <span className="count">Reading MCQ: Set {set}, correct answers only</span> : <>
        <span className={'clock' + (!st.done && left < 300 ? ' low' : '')} aria-label="Time remaining">{fmt(left)}</span>
        <span className="count">Set {set}: {answered} of 100 answered</span>
        <span className="spacer" />
        {!st.done && !st.start && <button className="btn ghost" type="button" onClick={startTimer}>Start timer</button>}
        {!st.done && (
          <button className={'btn' + (armed ? ' danger' : '')} type="button" onClick={onSubmit}>
            {armed ? `Confirm submit (${100 - answered} blank)` : 'Submit test'}
          </button>
        )}
        </>}
        <label className="theme">
          <span className="vh">Theme</span>
          <select value={theme} onChange={(e) => setTheme(e.target.value)} aria-label="Theme">
            <option value="light">☀ Light</option>
            <option value="dark">☾ Dark</option>
            <option value="auto">◐ Auto</option>
          </select>
        </label>
      </div></div>

      <header className="top wrap">
        <h1>Bangladesh Bank Assistant Director (ICT) Model Test 2026</h1>
        <nav className="modes" aria-label="Mode">
          <button type="button" className={reading ? '' : 'on'} aria-pressed={!reading} onClick={() => switchMode('exam')}>Model test</button>
          <button type="button" className={reading ? 'on' : ''} aria-pressed={reading} onClick={() => switchMode('reading')}>Reading MCQ</button>
        </nav>
        <p className="sub">1,000 practice MCQs for the ICT post in ten 100-question sets. Original questions written to the published ICT syllabus, not copied from past papers.</p>
        {reading ? <p className="note">Reading MCQ: every question with only its correct answer, for quick revision. Switch to Model test to sit the timed exam.</p> : <>
        <ul className="rules">
          <li><b>100 questions</b><span>1 mark each</span></li>
          <li><b>60 minutes</b><span>starts with your first answer</span></li>
          <li><b>−0.25</b><span>for each wrong answer</span></li>
          <li><b>0</b><span>for a blank answer</span></li>
        </ul>
        <p className="note">Each set: ICT 70, IQ and Mathematics 20, English 10. Sets 2 to 10 label every ICT question with its syllabus topic. The 60-minute limit and the 0.25 negative mark are assumptions; check your admit card for the real rules.</p>
        </>}
        <p className="pick">
          <label htmlFor="setSel">Question set</label>
          <select id="setSel" value={set} onChange={(e) => openSet(+e.target.value)}>
            {SETS.map((n) => <option key={n} value={n}>Set {n} (questions {(n - 1) * 100 + 1}–{n * 100})</option>)}
          </select>
          {!reading && <span>Each set keeps its own answers and timer.</span>}
        </p>
        <nav className="secs" aria-label="Sections">
          <a href="#ict">ICT 1–70</a><a href="#iqmath">IQ and Mathematics 71–90</a><a href="#english">English 91–100</a>
        </nav>
      </header>

      <main className="wrap">
        {!reading && st.done && Q.length > 0 && <Result ref={resultRef} Q={Q} st={st} set={set} onRetake={retake} />}
        <div className={!reading && st.done ? 'done' : ''}>
          {error ? <p className="note">The question file did not load. Reload the page to try again.</p>
            : !all ? <p className="note">Loading 1,000 questions…</p>
            : reading ? <Reading Q={Q} />
            : <Paper Q={Q} st={st} onPick={pick} />}
        </div>
        <footer>Practice material prepared for self-study. Check the latest Bangladesh Bank circular for the official syllabus and marks distribution.</footer>
      </main>
    </>
  )
}

function Reading({ Q }) {
  let cur = -1
  return Q.map(([sec, text, opts, right, , topic], i) => {
    let heading = null
    if (sec !== cur) {
      cur = sec
      const s = SECTIONS[sec]
      heading = <h2 className="sec" id={s[0]}>{s[1]}<span>{s[2]}</span></h2>
    }
    return (
      <div key={i}>
        {heading}
        <div className="q rd">
          {topic && <p className="tp">{topic}</p>}
          <p className="qt"><span className="qn">{i + 1}.</span><span>{text}</span></p>
          <p className="ans"><span className="bub">{L[right]}</span><span>{opts[right]}</span></p>
        </div>
      </div>
    )
  })
}

function Paper({ Q, st, onPick }) {
  let cur = -1
  return Q.map((q, i) => {
    const [sec, text, opts, right, expl, topic] = q
    let heading = null
    if (sec !== cur) {
      cur = sec
      const s = SECTIONS[sec]
      heading = <h2 className="sec" id={s[0]}>{s[1]}<span>{s[2]}</span></h2>
    }
    const a = st.ans[i]
    const k = st.done ? (a === undefined ? 'skip' : a === right ? 'ok' : 'no') : ''
    return (
      <div key={i}>
        {heading}
        <div className={'q' + (k ? ' ' + k : '')}>
          {topic && <p className="tp">{topic}</p>}
          <p className="qt"><span className="qn">{i + 1}.</span><span>{text}</span></p>
          <div className="opts" role="radiogroup" aria-label={`Question ${i + 1}`}>
            {opts.map((o, j) => {
              let c = 'opt' + (a === j ? ' sel' : '')
              if (st.done) { if (j === right) c += ' right'; else if (a === j) c += ' wrong' }
              return (
                <label key={j} className={c} onClick={(e) => { e.preventDefault(); onPick(i, j) }}>
                  <input type="radio" name={`q${i}`} checked={a === j} disabled={st.done} readOnly
                    onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onPick(i, j) } }} />
                  <span className="bub">{L[j]}</span><span>{o}</span>
                </label>
              )
            })}
          </div>
          {st.done && (
            <p className="verdict">
              <b className={k}>{k === 'ok' ? 'Correct, +1.' : k === 'no' ? 'Wrong, −0.25.' : 'Not answered, 0.'}</b>{' '}
              Answer: {L[right]}. {expl}
            </p>
          )}
        </div>
      </div>
    )
  })
}

function Result({ ref, Q, st, set, onRetake }) {
  const rows = SECTIONS.map((s) => ({ n: s[1], c: 0, w: 0, b: 0 }))
  Q.forEach((q, i) => {
    const a = st.ans[i], r = rows[q[0]]
    if (a === undefined) r.b++; else if (a === q[3]) r.c++; else r.w++
  })
  const C = rows.reduce((x, r) => x + r.c, 0)
  const W = rows.reduce((x, r) => x + r.w, 0)
  const B = rows.reduce((x, r) => x + r.b, 0)
  const S = C - W * 0.25
  const m = Math.floor(st.used / 60), s = st.used % 60
  return (
    <section id="result" ref={ref} aria-live="polite">
      <h2>Your result for Set {set}</h2>
      <p className="score">{S.toFixed(2)} <small>out of 100</small></p>
      <p className="sub">{C} correct, {W} wrong (−{(W * 0.25).toFixed(2)}), {B} blank. Time used: {m} min {s} s.</p>
      <div className="tablebox">
        <table className="brk">
          <thead><tr><th>Section</th><th>Correct</th><th>Wrong</th><th>Blank</th><th>Marks</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.n}><td>{r.n}</td><td>{r.c}</td><td>{r.w}</td><td>{r.b}</td><td>{(r.c - r.w * 0.25).toFixed(2)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="sub">The answer key now shows under every question.</p>
      <button className="btn ghost" type="button" onClick={onRetake}>Clear answers and retake this set</button>
    </section>
  )
}
