import { getLesson, getWord } from '../content/contentStore.js'
import { readProgress, saveReview } from './progressStore.js'

// Days before the next review, after each success. A miss starts again from the first one.
export const INTERVALS = [1, 3, 7, 16, 35]

// One short session. The home page proposes another one while words are still due.
const MAX_WORDS = 10



// Local date as YYYY-MM-DD, so a review becomes due at midnight and not at the hour of the lesson.
export function toDay(date, daysLater = 0) {
  const day = new Date(date)
  day.setDate(day.getDate() + daysLater)
  const pad = number => String(number).padStart(2, '0')
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`
}



// Words of the finished lessons. A word with no review yet is due one day after its lesson.
function getLearnedWords() {
  const { lessons, reviews } = readProgress()
  const learned = new Map()
  for (const [lessonId, doneAt] of Object.entries(lessons)) {
    for (const wordId of getLesson(lessonId)?.newWords ?? []) {
      learned.set(wordId, reviews[wordId] ?? { stage: 0, due: toDay(doneAt, INTERVALS[0]) })
    }
  }
  return learned
}



export const getLearnedWordIds = () => [...getLearnedWords().keys()]



// The oldest come first, so no word waits forever. Then the weakest.
export function getDueWords(now = new Date()) {
  const today = toDay(now)
  return [...getLearnedWords()]
    .filter(([, review]) => review.due && review.due <= today)
    .sort(([, a], [, b]) => a.due.localeCompare(b.due) || a.stage - b.stage)
    .slice(0, MAX_WORDS)
    .map(([wordId]) => getWord(wordId))
}



export function recordReview(wordId, success, now = new Date()) {
  const { stage } = getLearnedWords().get(wordId) ?? { stage: 0 }
  const next = success ? stage + 1 : 0
  // No date after the last interval: the word is known.
  saveReview(wordId, { stage: next, due: next < INTERVALS.length ? toDay(now, INTERVALS[next]) : null })
}
