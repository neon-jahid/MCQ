import { useEffect, useState } from 'react'
import './App.css'
import { allQuestions, loadBank, read, setNumbers, write } from './lib.js'
import Guide from './pages/Guide.jsx'
import Home from './pages/Home.jsx'
import ModelTest from './pages/ModelTest.jsx'
import Progress from './pages/Progress.jsx'
import Reading from './pages/Reading.jsx'
import Study from './pages/Study.jsx'
import { currentUser } from './users.js'
import './mobile.css'

const THEME_KEY = 'bbad2026-ict-model-test-v2-theme'

// address: #/ , #/<category>/<test|reading|study>[/<subject>/<topic>] ,
// #/subject/<subject>[/<subject>/<topic>] , #/guide[/<guide>/<lesson>] , #/progress
const parse = () => location.hash.replace(/^#\/?/, '').split('/').map((p) => {
  try { return decodeURIComponent(p) } catch { return p }
})

export default function App() {
  const [bank, setBank] = useState(null)
  const [error, setError] = useState(false)
  const [user, setUser] = useState(currentUser) // pages are remounted when it changes
  const [route, setRoute] = useState(parse)
  const [theme, setTheme] = useState(() => read(THEME_KEY) || 'auto')

  useEffect(() => { loadBank().then(setBank).catch(() => setError(true)) }, [])

  useEffect(() => {
    const on = () => { setRoute(parse()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', theme)
    write(THEME_KEY, theme)
  }, [theme])

  const [id, mode, subject, topic] = route
  const cat = bank?.categories.find((c) => c.id === id)
  const sub = id === 'subject' ? bank?.subjects.find((s) => s.id === mode) : null
  const isHome = bank && !cat && !sub && id !== 'guide' && id !== 'progress'

  return (
    <div className={'app' + (isHome ? ' full' : '')}>
      <div className="nav wrap">
        <a className="brand" href="#/">MCQ Test</a>
        <div className="exams">
          {bank?.categories.map((c) => (
            <a key={c.id} href={`#/${c.id}`} className={cat === c ? 'on' : ''} aria-current={cat === c ? 'page' : undefined}>{c.name}</a>
          ))}
        </div>
        <span className="spacer" />
        {/* on phones this is the bar at the bottom of the screen */}
        <div className="tabs">
          <a href="#/" className={'home-tab' + (isHome ? ' on' : '')}><Icon d="M4 11l8-7 8 7M6 10v10h12V10" />Home</a>
          <a href="#/progress" className={id === 'progress' ? 'on' : ''}><Icon d="M5 20v-7M12 20V5M19 20v-10" />Dashboard</a>
          <a href="#/guide" className={id === 'guide' ? 'on' : ''}><Icon d="M4 5h6a2 2 0 012 2v13a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v13a2 2 0 012-2h6z" />Learning guides</a>
        </div>
        <select className="theme" value={theme} onChange={(e) => setTheme(e.target.value)} aria-label="Theme">
          <option value="light">☀ Light</option>
          <option value="dark">☾ Dark</option>
          <option value="auto">◐ Auto</option>
        </select>
      </div>

      <div key={user}>
      {error ? <p className="note wrap">The question files did not load. Reload the page to try again.</p>
        : !bank ? <p className="note wrap">Loading questions…</p>
        : cat ? <Category key={cat.id} cat={cat} mode={mode} subject={subject} topic={topic} />
        : sub ? <Subject key={sub.id} bank={bank} subject={sub} topic={topic} />
        : id === 'progress' ? <Progress bank={bank} onUser={setUser} />
        : id === 'guide' ? <Guide guides={bank.guides} id={mode} lesson={subject} />
        : <Home bank={bank} />}
      </div>

      <footer className="wrap">Practice material prepared for self-study. Check the latest circular for the official syllabus and marks distribution.</footer>
    </div>
  )
}

const Icon = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>

function Category({ cat, mode, subject, topic }) {
  const hasSets = setNumbers(cat.questions).length > 0
  const current = hasSets && (mode === 'test' || mode === 'reading') ? mode : 'study'
  const tabs = [
    ...(hasSets ? [['test', 'Model test'], ['reading', 'Reading MCQ']] : []),
    ['study', 'Topic-wise study'],
  ]
  return (
    <main className="wrap">
      <header className="top">
        <h1>{cat.name}</h1>
        {tabs.length > 1 && (
        <nav className="modes" aria-label="Mode">
            {tabs.map(([m, label]) => (
              <a key={m} href={`#/${cat.id}/${m}`} className={current === m ? 'on' : ''} aria-current={current === m ? 'page' : undefined}>{label}</a>
            ))}
          </nav>
        )}
      </header>
      {current === 'test' ? <ModelTest cat={cat} />
        : current === 'reading' ? <Reading cat={cat} />
        : <Study cat={cat} base={`#/${cat.id}/study`} subject={subject} topic={topic} />}
    </main>
  )
}

// one subject, with the questions of every exam category
function Subject({ bank, subject, topic }) {
  const pool = {
    subjects: [subject],
    questions: allQuestions(bank).filter((q) => q.subject === subject.id),
  }
  const guide = bank.guides.find((g) => g.id === subject.id)
  return (
    <main className="wrap" data-subject={subject.id}>
      <header className="top">
        <h1>{subject.name}</h1>
        <p className="sub">{subject.description}</p>
        {guide && <p><a className="btn ghost" href={`#/guide/${guide.id}`}>Read the {guide.name} guide</a></p>}
      </header>
      <Study cat={pool} base={`#/subject/${subject.id}`} subject={topic && subject.id} topic={topic} />
    </main>
  )
}
