import { useState } from 'react'
import { L } from '../lib.js'
import { record, saveTest } from '../tracker.js'
import { Options, QuestionText } from './Question.jsx'

// an untimed test on the given questions; submitting adds it to the user's record
export default function Quiz({ items, onSubmitted, onAgain, againLabel = 'Take another test' }) {
  const [ans, setAns] = useState({})
  const [done, setDone] = useState(false)
  const answered = Object.keys(ans).length
  const right = items.filter((q, i) => ans[i] === q.answer).length

  const submit = () => {
    items.forEach((q, i) => { if (ans[i] !== undefined) record(q, ans[i] === q.answer) })
    saveTest({ at: Date.now(), total: items.length, right, wrong: answered - right, blank: items.length - answered })
    setDone(true)
    onSubmitted?.()
    window.scrollTo(0, 0)
  }

  return (
    <>
      {done ? (
        <section id="result" aria-live="polite">
          <h2>Your result</h2>
          <p className="score">{right} <small>out of {items.length}</small></p>
          <p className="sub">{right} correct, {answered - right} wrong, {items.length - answered} blank. No negative marking.</p>
          <button className="btn" type="button" onClick={onAgain}>{againLabel}</button>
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
