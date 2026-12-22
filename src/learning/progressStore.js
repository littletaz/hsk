const STORAGE_KEY = 'hsk-wall-progress-v1'

export const SKILLS = { understand: 'understand', say: 'say' }



export function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return { words: saved?.words ?? {}, lessons: saved?.lessons ?? {}, reviews: saved?.reviews ?? {} }
  } catch {
    return { words: {}, lessons: {}, reviews: {} }
  }
}



function write(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Private browsing can refuse storage. The lesson still works.
  }
}



export function markWord(wordId, skill) {
  const progress = readProgress()
  const entry = progress.words[wordId] ?? { understand: 0, say: 0 }
  entry[skill] += 1
  entry.seenAt = new Date().toISOString()
  progress.words[wordId] = entry
  write(progress)
}



export function markLessonDone(lessonId) {
  const progress = readProgress()
  // Keeps the first date: to do a lesson again must not delay its reviews.
  progress.lessons[lessonId] ??= new Date().toISOString()
  write(progress)
}



export const getDoneLessonIds = () => new Set(Object.keys(readProgress().lessons))



export function saveReview(wordId, review) {
  const progress = readProgress()
  progress.reviews[wordId] = review
  write(progress)
}



// "learning" is the pale card. A word with no more review date is known: full colour.
export function getWordState(wordId) {
  const { words, reviews } = readProgress()
  if (reviews[wordId]?.due === null) return 'known'
  if (reviews[wordId]) return 'learning'
  return words[wordId]?.understand || words[wordId]?.say ? 'learning' : 'new'
}
