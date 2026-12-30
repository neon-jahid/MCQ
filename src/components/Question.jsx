import { useState } from 'react'
import { L, url } from '../lib.js'
import { questionKey, saved, toggleSaved } from '../tracker.js'

export function QuestionText({ item, number }) {
  return (
    <>
      <div className="qhead">
        <p className="tp">{item.topic}</p>
        <SaveButton item={item} />
      </div>
      <p className="qt"><span className="qn">{number}.</span><span>{item.q}</span></p>
      {item.image && <img className="qimg" src={url(`${item.category}/images/${item.image}`)} alt={`Figure for question ${number}`} />}
    </>
  )
}

function SaveButton({ item }) {
  const [on, setOn] = useState(() => saved().includes(questionKey(item)))
  return (
    <button type="button" className={'save' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setOn(toggleSaved(item))}>
      {on ? '★ Saved' : '☆ Save'}
    </button>
  )
}

// picked: chosen option index or undefined. reveal: show right/wrong colours and lock.
export function Options({ item, name, number, picked, reveal, onPick }) {
  return (
    <div className="opts" role="radiogroup" aria-label={`Question ${number}`}>
      {item.options.map((o, j) => {
        let c = 'opt' + (picked === j ? ' sel' : '')
        if (reveal) { if (j === item.answer) c += ' right'; else if (picked === j) c += ' wrong' }
        return (
          <label key={j} className={c} onClick={(e) => { e.preventDefault(); onPick(j) }}>
            <input type="radio" name={name} checked={picked === j} disabled={reveal} readOnly
              onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onPick(j) } }} />
            <span className="bub">{L[j]}</span><span>{o}</span>
          </label>
        )
      })}
    </div>
  )
}

function Answer({ item }) {
  return item.options
    ? <p className="ans"><span className="bub">{L[item.answer]}</span><span>{item.options[item.answer]}</span></p>
    : <p className="ans"><span>{item.answerText}</span></p>
}

function Notes({ item }) {
  return (
    <>
      {item.explanation && <p className="verdict">{item.explanation}</p>}
      {item.unverified && <p className="flag">উত্তরটি যাচাই করা যায়নি, মিলিয়ে নিন।</p>}
      {item.source && <p className="src">{item.source}</p>}
    </>
  )
}

// practice card for a question without options
export function RevealCard({ item, number }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="q">
      <QuestionText item={item} number={number} />
      {open ? <><Answer item={item} /><Notes item={item} /></>
        : <button className="btn ghost" type="button" onClick={() => setOpen(true)}>Show answer</button>}
    </div>
  )
}

// question with only its correct answer
export function AnswerCard({ item, number }) {
  return (
    <div className="q rd">
      <QuestionText item={item} number={number} />
      <Answer item={item} />
      <Notes item={item} />
    </div>
  )
}
