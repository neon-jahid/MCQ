// validates public/data: run with `npm run check` after changing questions
import { readdirSync } from 'node:fs'
import { exists, json, problems, root } from './data.mjs'
import { keyOf } from './norm.mjs'

const errors = []
const site = new Map()
const subjects = json('subjects.json').map((s) => s.id)
const categories = json('categories.json')
const ids = new Set()

for (const cat of categories) {
  if (ids.has(cat.id)) errors.push(`category "${cat.id}" is listed twice`)
  ids.add(cat.id)
  if (!cat.name || !cat.description || !cat.test?.minutes) errors.push(`category "${cat.id}" needs name, description and test`)

  // a file that is not listed is never loaded, so its questions would be lost silently
  const onDisk = exists(cat.id) ? readdirSync(new URL(cat.id, root)).filter((f) => f.endsWith('.json')) : []
  for (const f of onDisk) if (!cat.files.includes(f)) errors.push(`${cat.id}/${f} is not listed in categories.json`)

  let count = 0
  for (const file of cat.files) {
    const subject = file === 'model-test.json' ? null : file.replace('.json', '')
    if (subject && !subjects.includes(subject)) errors.push(`${cat.id}/${file}: file name must be a subject id or model-test.json`)
    json(`${cat.id}/${file}`).forEach((q, i) => {
      const at = `${cat.id}/${file} #${i + 1}`
      count++
      for (const p of problems(q, subjects)) errors.push(`${at}: ${p}`)
      if (subject && q.subject !== subject) errors.push(`${at}: subject "${q.subject}" belongs in ${q.subject}.json`)
      if (subject && q.set) errors.push(`${at}: questions with a set belong in model-test.json`)
      if (q.set && cat.sections && !cat.sections.some((s) => s.subjects.includes(q.subject))) errors.push(`${at}: subject "${q.subject}" is in no section, so it would be hidden`)
      if (q.image && !exists(`${cat.id}/images/${q.image}`)) errors.push(`${at}: missing image ${q.image}`)
      // model test sets are the one exception: they can repeat each other
      const key = keyOf(q)
      const first = site.get(key)
      if (!first) site.set(key, { at, set: q.set })
      else if (!q.set || !first.set) errors.push(`${at}: duplicate of ${first.at}`)
    })
  }
  console.log(`${cat.id}: ${count} questions`)
}

for (const g of json('guides/index.json')) {
  for (const l of g.lessons) {
    if (!exists(`guides/${g.id}/${l.id}.md`)) errors.push(`missing guide lesson ${g.id}/${l.id}.md`)
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`OK: ${site.size} different questions`)
