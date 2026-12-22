import course from './course.json'
import phrases from './phrases.json'
import words from './words.json'

const files = import.meta.glob('./lessons/*.json', { eager: true, import: 'default' })
const lessonsById = new Map(Object.values(files).map(lesson => [lesson.id, lesson]))
const wordsById = new Map(words.map(word => [word.id, word]))
const phrasesById = new Map(phrases.map(phrase => [phrase.id, phrase]))

// course.json holds the order. A lesson that is not in it stays hidden.
export const lessons = course.map(id => lessonsById.get(id))

export const getWord = id => wordsById.get(id)
export const getPhrase = id => phrasesById.get(id)
export const getLesson = id => lessonsById.get(id)
export const getLessonNumber = id => course.indexOf(id) + 1
export const getLessonAfter = id => lessons[getLessonNumber(id)]
