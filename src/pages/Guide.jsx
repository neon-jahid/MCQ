import { useEffect, useRef, useState } from 'react'
import Markdown from '../components/Markdown.jsx'
import { loadText } from '../lib.js'

// #/guide, #/guide/<id>, #/guide/<id>/<lesson>
export default function Guide({ guides, id, lesson }) {
  const guide = guides.find((g) => g.id === id)
  if (!guide) {
    return (
      <main className="wrap">
        <header className="top">
          <h1>Learning guides</h1>
          <p className="sub">Lessons to read, without MCQs.</p>
        </header>
        <GuideCards guides={guides} />
      </main>
    )
  }
  const i = Math.max(0, guide.lessons.findIndex((l) => l.id === lesson))
  return <Lesson key={`${guide.id}/${guide.lessons[i].id}`} guide={guide} index={i} />
}

export function GuideCards({ guides }) {
  return (
    <div className="tiles">
      {guides.map((g) => (
        <a className="tile" key={g.id} href={`#/guide/${g.id}`}>
          <b>{g.name}</b><span>{g.description}</span><small>{g.lessons.length} lessons</small>
        </a>
      ))}
    </div>
  )
}

function Lesson({ guide, index }) {
  const lesson = guide.lessons[index]
  const [text, setText] = useState(null)
  useEffect(() => {
    loadText(`guides/${guide.id}/${lesson.id}.md`).then(setText).catch(() => setText('এই lesson লোড হয়নি। পেজটি reload করুন।'))
  }, [guide.id, lesson.id])
  // on phones the lesson list is one scrolling row: bring the open lesson into view
  const list = useRef(null)
  useEffect(() => {
    const row = list.current, on = row.querySelector('.on')
    row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2
  }, [])
  const link = (l) => `#/guide/${guide.id}/${l.id}`
  const prev = guide.lessons[index - 1], next = guide.lessons[index + 1]
  return (
    <main className="wrap">
      <header className="top"><h1>{guide.name}</h1></header>
      <nav className="secs" aria-label="Lessons" ref={list}>
        {guide.lessons.map((l, i) => (
          <a key={l.id} href={link(l)} className={i === index ? 'on' : ''} aria-current={i === index ? 'page' : undefined}>{i + 1}. {l.title}</a>
        ))}
      </nav>
      <article className="lesson">
        <h2>{lesson.title}</h2>
        {text === null ? <p className="note">Loading…</p> : <Markdown text={text} />}
      </article>
      <p className="pager">
        {prev ? <a className="btn ghost" href={link(prev)}>← {prev.title}</a> : <span />}
        {next && <a className="btn" href={link(next)}>{next.title} →</a>}
      </p>
    </main>
  )
}
