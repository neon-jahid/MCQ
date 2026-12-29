// validates public/data: run with `npm run check` after adding questions
import { existsSync, readFileSync } from 'node:fs'

const root = new URL('../public/data/', import.meta.url)
const json = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'))
const errors = []
const subjects = json('subjects.json').map((s) => s.id)

for (const cat of json('categories.json')) {
  const seen = new Map()
  let count = 0
  for (const file of cat.files) {
    json(`${cat.id}/${file}`).forEach((q, i) => {
      const at = `${cat.id}/${file} #${i + 1}`
      count++
      if (!q.q) errors.push(`${at}: empty question`)
      if (q.answerText !== undefined) {
        if (!String(q.answerText).trim() || q.options || q.set) errors.push(`${at}: an answerText item needs text and no options or set`)
      } else if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 6) errors.push(`${at}: needs 2 to 6 options`)
      else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) errors.push(`${at}: bad answer index`)
      if (!subjects.includes(q.subject)) errors.push(`${at}: unknown subject "${q.subject}"`)
      if (q.set && cat.sections && !cat.sections.some((s) => s.subjects.includes(q.subject))) errors.push(`${at}: subject "${q.subject}" is in no section, so it would be hidden`)
      if (!q.topic) errors.push(`${at}: missing topic`)
      if (q.image && !existsSync(new URL(`${cat.id}/images/${q.image}`, root))) errors.push(`${at}: missing image ${q.image}`)
      const key = JSON.stringify([q.q, q.options || q.answerText])
      if (seen.has(key)) errors.push(`${at}: duplicate of ${seen.get(key)}`)
      else seen.set(key, at)
    })
  }
  console.log(`${cat.id}: ${count} questions`)
}

for (const g of json('guides/index.json')) {
  for (const l of g.lessons) {
    if (!existsSync(new URL(`guides/${g.id}/${l.id}.md`, root))) errors.push(`missing guide lesson ${g.id}/${l.id}.md`)
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log('OK')
