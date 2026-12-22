import { lessons } from '../content/contentStore.js'
import { getDoneLessonIds } from './progressStore.js'

// The first lesson not done yet. When all are done, the course starts again from the first one.
export function getCurrentLesson() {
  const doneIds = getDoneLessonIds()
  return lessons.find(lesson => !doneIds.has(lesson.id)) ?? lessons[0]
}
