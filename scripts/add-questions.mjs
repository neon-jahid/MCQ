// npm run add -- <category> <new-questions.json> [--dry]
// appends each question to <category>/<subject>.json. Repeats are skipped; existing questions are never changed.
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { exists, json, problems, root, writeQuestions } from './data.mjs'
import { keyOf } from './norm.mjs'

const [category, input, flag] = process.argv.slice(2)
const categories = json('categories.json')
const cat = categories.find((c) => c.id === category)
if (!cat || !input) {
  console.error(`usage: npm run add -- <${categories.map((c) => c.id).join('|')}> <file.json> [--dry]`)
  process.exit(1)
}

const subjects = json('subjects.json').map((s) => s.id)
const incoming = JSON.parse(readFileSync(input, 'utf8'))
const bad = incoming.flatMap((q, i) => [...problems(q, subjects), ...(q.set ? ['sets are added to model-test.json by hand'] : [])].map((p) => `#${i + 1}: ${p}`))
for (const q of incoming) if (q.image && !exists(`${category}/images/${q.image}`)) bad.push(`missing image ${category}/images/${q.image}`)
if (bad.length) {
  console.error('Nothing was added.\n' + bad.join('\n'))
  process.exit(1)
}

const seen = new Set(categories.flatMap((c) => c.files.flatMap((f) => json(`${c.id}/${f}`).map(keyOf))))
const bySubject = new Map()
let skipped = 0
for (const q of incoming) {
  const key = keyOf(q)
  if (seen.has(key)) { skipped++; continue }
  seen.add(key)
  bySubject.set(q.subject, [...(bySubject.get(q.subject) || []), q])
}

for (const [subject, added] of bySubject) {
  const file = `${subject}.json`
  console.log(`${category}/${file}: +${added.length}`)
  if (flag === '--dry') continue
  mkdirSync(new URL(category, root), { recursive: true })
  writeQuestions(`${category}/${file}`, [...(exists(`${category}/${file}`) ? json(`${category}/${file}`) : []), ...added])
  if (!cat.files.includes(file)) cat.files.push(file)
}
if (flag !== '--dry') writeFileSync(new URL('categories.json', root), JSON.stringify(categories, null, 2) + '\n')
console.log(`${skipped} repeats skipped${flag === '--dry' ? ' (dry run, nothing written)' : ''}`)
