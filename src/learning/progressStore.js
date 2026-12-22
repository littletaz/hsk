const STORAGE_KEY = 'hsk-wall-progress-v1'

export const SKILLS = { understand: 'understand', say: 'say' }



function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return { words: saved?.words ?? {}, lessons: saved?.lessons ?? {} }
  } catch {
    return { words: {}, lessons: {} }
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
  const progress = read()
  const entry = progress.words[wordId] ?? { understand: 0, say: 0 }
  entry[skill] += 1
  entry.seenAt = new Date().toISOString()
  progress.words[wordId] = entry
  write(progress)
}



export function markLessonDone(lessonId) {
  const progress = read()
  progress.lessons[lessonId] = new Date().toISOString()
  write(progress)
}



export const getDoneLessonIds = () => new Set(Object.keys(read().lessons))



// "learning" is the pale card. The full colour comes with the reviews, not in this prototype.
export function getWordState(wordId) {
  const entry = read().words[wordId]
  return entry && (entry.understand || entry.say) ? 'learning' : 'new'
}
