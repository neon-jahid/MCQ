export const L = 'ABCDEF'
export const url = (path) => import.meta.env.BASE_URL + 'data/' + path

export function read(key) {
  try { return localStorage.getItem(key) } catch { return null }
}
export function write(key, value) {
  try { localStorage.setItem(key, value) } catch { /* ignore */ }
}

async function get(path, as = 'json') {
  const r = await fetch(url(path))
  if (!r.ok) throw new Error(path)
  return r[as]()
}
export const loadText = (path) => get(path, 'text')

// exam categories (with their questions), the shared subject list and the guide index
export async function loadBank() {
  const [cats, subjects, guides] = await Promise.all(
    ['categories.json', 'subjects.json', 'guides/index.json'].map((p) => get(p)),
  )
  const categories = await Promise.all(cats.map(async (c) => {
    const files = await Promise.all(c.files.map((f) => get(`${c.id}/${f}`)))
    return {
      ...c,
      subjects,
      // sections of the exam paper; by default one per subject
      sections: c.sections || subjects.map((s) => ({ ...s, subjects: [s.id] })),
      questions: files.flat().map((q) => ({ ...q, category: c.id })),
    }
  }))
  return { categories, subjects, guides }
}

export const allQuestions = (bank) => bank.categories.flatMap((c) => c.questions)

export const setNumbers = (questions) =>
  [...new Set(questions.map((q) => q.set).filter(Boolean))].sort((a, b) => a - b)

export const sectionOf = (cat, q) => cat.sections.find((s) => s.subjects.includes(q.subject))

// questions of one set in section order; file order is kept inside a section
export const questionsOfSet = (cat, n) =>
  cat.sections.flatMap((s) => cat.questions.filter((q) => q.set === n && s.subjects.includes(q.subject)))
