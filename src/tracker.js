// the user's own record, kept only in this browser (localStorage)
import { read, write } from './lib.js'
import { userKey } from './users.js'

const TRIED = 'mcq-warmup'
const TESTS = 'mcq-warmup-tests'
const DAYS = 'mcq-days'

const parse = (key, empty) => {
  try { return JSON.parse(read(userKey(key))) || empty } catch { return empty }
}
// keys saved earlier began with the category id
const plain = (key) => key.replace(/^(bank-it|bcs|primary|others)\|/, '')
const save = (key, value) => write(userKey(key), JSON.stringify(value))

// a question is recognised by its text, so it survives new questions being added
export const questionKey = (q) => [q.q, ...(q.options || [q.answerText])].join('|')

export const dayOf = (date) => date.toLocaleDateString('en-CA') // yyyy-mm-dd, local time

export const tried = () => Object.fromEntries(Object.entries(parse(TRIED, {})).map(([k, v]) => [plain(k), v])) // { key: { ok, n } }
export function record(question, ok) {
  const all = tried()
  const key = questionKey(question)
  all[key] = { ok, n: (all[key]?.n || 0) + 1 }
  save(TRIED, all)
  const d = days()
  const today = dayOf(new Date())
  d[today] = (d[today] || 0) + 1
  save(DAYS, d)
}

const SAVED = 'mcq-saved'
export const saved = () => [...new Set(parse(SAVED, []).map(plain))] // question keys, newest first
export function toggleSaved(question) {
  const key = questionKey(question)
  const list = saved()
  const on = !list.includes(key)
  save(SAVED, on ? [key, ...list] : list.filter((k) => k !== key))
  return on
}

export const days = () => parse(DAYS, {}) // { day: answers given }

// the last `count` days, oldest first
export function lastDays(count, all = days()) {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (count - 1 - i))
    return { date, n: all[dayOf(date)] || 0 }
  })
}

// days in a row with at least one answer; today may still be empty
export function streak(all = days()) {
  const date = new Date()
  if (!all[dayOf(date)]) date.setDate(date.getDate() - 1)
  let n = 0
  while (all[dayOf(date)]) { n++; date.setDate(date.getDate() - 1) }
  return n
}

export const tests = () => parse(TESTS, []) // newest first
export const saveTest = (result) => save(TESTS, [result, ...tests()].slice(0, 50))

export function clearRecord() {
  save(TRIED, {})
  save(TESTS, [])
  save(DAYS, {})
}

export function summary(all = tried()) {
  const list = Object.values(all)
  const right = list.filter((x) => x.ok).length
  return { total: list.length, right, wrong: list.length - right }
}
