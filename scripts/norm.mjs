// the same question with the same answer counts as a duplicate, ignoring spaces and punctuation
const norm = (s) => String(s).normalize('NFC').toLowerCase()
  .replace(/[\s?？।.,:;'"‘’“”`\u200c\u200d]+/g, '').replace(/[—–\-=]+$/, '')

export const answerOf = (q) => q.answerText ?? q.options?.[q.answer]
export const keyOf = (q) => JSON.stringify([norm(q.q), norm(answerOf(q)), q.image || ''])
