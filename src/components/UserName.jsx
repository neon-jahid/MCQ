import { useState } from 'react'
import { currentUser, signIn, users } from '../users.js'

// pick or create a user name
export default function UserName({ onChange }) {
  const [name, setName] = useState('')
  const me = currentUser()
  const others = users().filter((n) => n !== me)
  const go = (n) => {
    const used = signIn(n)
    if (used) { setName(''); onChange(used) }
  }
  return (
    <div className="who">
      <form onSubmit={(e) => { e.preventDefault(); go(name) }}>
        <label htmlFor="userName">{me ? 'Use another name' : 'Your name'}</label>
        <input id="userName" value={name} maxLength={20} autoComplete="off" placeholder="e.g. rahim" onChange={(e) => setName(e.target.value)} />
        <button className="btn" type="submit" disabled={!name.trim()}>{me ? 'Switch' : 'Start'}</button>
      </form>
      {others.length > 0 && (
        <p className="who-list">
          <span>Saved here:</span>
          {others.map((n) => <button key={n} type="button" onClick={() => go(n)}>{n}</button>)}
        </p>
      )}
    </div>
  )
}
