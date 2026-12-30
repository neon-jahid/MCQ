// shared by check-data.mjs and add-questions.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

export const root = new URL('../public/data/', import.meta.url)
export const json = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'))
export const exists = (p) => existsSync(new URL(p, root))
// one question per line, so a change shows up as one line in git
export const writeQuestions = (p, list) =>
  writeFileSync(new URL(p, root), '[\n' + list.map((q) => JSON.stringify(q)).join(',\n') + '\n]\n')

const FIELDS = ['set', 'subject', 'topic', 'q', 'options', 'answer', 'answerText', 'explanation', 'source', 'unverified', 'image']

// everything that can be checked about one question on its own; returns a list of problems
export function problems(q, subjects) {
  const out = []
  const unknown = Object.keys(q).filter((k) => !FIELDS.includes(k))
  if (unknown.length) out.push(`unknown field ${unknown.join(', ')}`)
  if (typeof q.q !== 'string' || !q.q.trim()) out.push('empty question')
  if (q.answerText !== undefined) {
    if (!String(q.answerText).trim() || q.options || q.set) out.push('an answerText item needs text and no options or set')
  } else if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 6) out.push('needs 2 to 6 options')
  else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) out.push('bad answer index')
  if (!subjects.includes(q.subject)) out.push(`unknown subject "${q.subject}"`)
  if (!q.topic) out.push('missing topic')
  return out
}
