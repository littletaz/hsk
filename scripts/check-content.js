// Checks that every id used by a phrase or a lesson exists. Run: npm run check
import { readFileSync, readdirSync } from 'node:fs'

const CONTENT = new URL('../src/content/', import.meta.url)
const readJson = path => JSON.parse(readFileSync(new URL(path, CONTENT)))

const words = readJson('words.json')
const phrases = readJson('phrases.json')
const lessons = readdirSync(new URL('lessons/', CONTENT)).map(file => readJson(`lessons/${file}`))
const course = readJson('course.json')
const errors = []



function indexIds(items, label) {
  const ids = new Set()
  for (const { id } of items) {
    if (ids.has(id)) errors.push(`${label}: duplicate id ${id}`)
    ids.add(id)
  }
  return ids
}



function expectIds(ids, known, source) {
  for (const id of ids) {
    if (!known.has(id)) errors.push(`${source}: unknown id ${id}`)
  }
}



const wordIds = indexIds(words, 'words')
const phraseIds = indexIds(phrases, 'phrases')

expectIds(course, indexIds(lessons, 'lessons'), 'course')
expectIds(readJson('pocket.json'), phraseIds, 'pocket')
for (const word of words) expectIds(word.phrase ? [word.phrase] : [], phraseIds, word.id)
for (const phrase of phrases) expectIds(phrase.words, wordIds, phrase.id)
for (const lesson of lessons) {
  expectIds([...lesson.newWords, ...lesson.recallWords], wordIds, lesson.id)
  expectIds(lesson.dialogue.map(line => line.phrase), phraseIds, lesson.id)
  for (const step of lesson.steps) {
    if (step.mission) {
      const speakers = lesson.dialogue
        .filter(line => phrases.find(({ id }) => id === line.phrase)?.words.includes(step.mission.word))
        .map(line => line.who)
      if (new Set(speakers).size !== 1) errors.push(`${lesson.id}: mission word needs one speaker`)
    }
    if (step.phrase) expectIds([step.phrase], phraseIds, lesson.id)
    if (!step.replies) continue
    expectIds([step.after, ...step.replies.map(reply => reply.phrase)], phraseIds, lesson.id)
  }
  for (const id of lesson.newWords) {
    const word = words.find(item => item.id === id)
    if (word && (!(word.picture || word.emoji) || !word.phrase)) errors.push(`${id}: new word without picture, emoji or phrase`)
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
for (const lesson of lessons) {
  if (lesson.review?.verdict !== 'approved') console.warn(`${lesson.id}: not approved by taiwan-editor`)
}
console.log(`OK: ${words.length} words, ${phrases.length} phrases, ${lessons.length} lesson(s)`)
