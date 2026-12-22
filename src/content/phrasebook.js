import { getPhrase, getWord, lessons } from './contentStore.js'
import pocket from './pocket.json'

const stripAccents = text => text.normalize('NFD').replace(/\p{M}/gu, '')
const toTerms = text => stripAccents(text.toLowerCase()).replace(/['’]/g, '').match(/[a-z0-9-]+/g) ?? []



// The lines of the partner stay out: this book holds what the learner can say.
const getSayable = lesson => [
  ...lesson.dialogue.filter(line => line.who === 'me').map(line => line.phrase),
  ...lesson.steps.filter(step => step.type === 'casual').map(step => step.phrase),
]



function buildGroups() {
  const groups = new Map([['Help and basics', pocket]])
  for (const lesson of lessons) {
    const ids = getSayable(lesson)
    if (ids.length) groups.set(lesson.situation, [...groups.get(lesson.situation) ?? [], ...ids])
  }
  return [...groups].map(([title, ids]) => ({ title, phrases: [...new Set(ids)].map(getPhrase) }))
}

export const phraseGroups = buildGroups()



const words = lessons.flatMap(lesson => lesson.newWords).map(getWord)
  .map(word => ({ id: word.id, trad: word.trad, pinyin: word.pinyin, en: word.senses.join(', ') }))
const examples = lessons.flatMap(lesson => lesson.newWords).map(id => getPhrase(getWord(id).phrase))
const unique = new Map([...phraseGroups.flatMap(group => group.phrases), ...words, ...examples]
  .map(entry => [entry.trad, entry]))
const index = [...unique.values()].map(entry => ({
  entry,
  terms: toTerms(`${entry.en} ${entry.keywords ?? ''}`),
  pinyin: toTerms(entry.pinyin).join(''),
}))



// Exact words count more than beginnings, so "tea" finds the tea before the teacher.
function score({ entry, terms, pinyin }, query, queryTerms) {
  if (entry.trad.includes(query)) return queryTerms.length * 2 + 1
  const points = queryTerms.reduce((total, term) => {
    if (terms.includes(term)) return total + 2
    return total + (terms.some(item => item.startsWith(term)) ? 1 : 0)
  }, 0)
  const typed = queryTerms.join('')
  return points || (typed && pinyin.includes(typed) ? 1 : 0)
}



export function searchPhrases(text, limit = 20) {
  const query = text.trim()
  const queryTerms = toTerms(query)
  if (!query) return []
  return index
    .map(item => ({
      entry: item.entry,
      points: score(item, query, queryTerms),
      length: item.terms.length,
    }))
    .filter(result => result.points)
    .sort((a, b) => b.points - a.points || a.length - b.length)
    .slice(0, limit)
    .map(result => result.entry)
}
