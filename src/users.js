// user names on this browser. No password and no server: a name only keeps records apart.
const KEY = 'mcq-users'

function load() {
  try {
    const j = JSON.parse(localStorage.getItem(KEY))
    if (j && Array.isArray(j.list)) return j
  } catch { /* ignore */ }
  return { list: [], current: '', owner: '' }
}
function store(value) {
  try { localStorage.setItem(KEY, JSON.stringify(value)) } catch { /* ignore */ }
}

export const users = () => load().list
export const currentUser = () => load().current

// signs in as this name, creating it if new; returns the stored spelling
export function signIn(typed) {
  const wanted = typed.trim().replace(/\s+/g, ' ').slice(0, 20)
  if (!wanted) return ''
  const s = load()
  const name = s.list.find((n) => n.toLowerCase() === wanted.toLowerCase()) || wanted
  if (!s.list.includes(name)) s.list.push(name)
  // the first name takes over what was saved before user names existed
  s.owner ||= name
  s.current = name
  store(s)
  return name
}

// storage key of the current user's copy of `key`
export function userKey(key) {
  const { current, owner } = load()
  return !current || current === owner ? key : `u:${current}:${key}`
}
