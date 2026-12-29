// the user's own record, kept only in this browser (localStorage)
import { read, write } from './lib.js'
import { userKey } from './users.js'

const TRIED = 'mcq-warmup'
const TESTS = 'mcq-warmup-tests'
const DAYS = 'mcq-days'

const parse = (key, empty) => {
  try { return JSON.parse(read(userKey(key))) || empty } catch { return empty }
}
const save = (key, value) => write(userKey(key), JSON.stringify(value))

// a question is recognised by its text, so it survives new questions being added
export const questionKey = (q) => [q.category, q.q, ...q.options].join('|')

export const dayOf = (date) => date.toLocaleDateString('en-CA') // yyyy-mm-dd, local time

export const tried = () => parse(TRIED, {}) // { key: { ok, n } }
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
