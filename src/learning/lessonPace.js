// Estimated seconds for one unit of each exercise. Adjust them with real lesson times.
const SECONDS_PER_UNIT = {
  scene: 30,
  sounds: 60,
  tell: 8,
  words: 35,
  listen: 8,
  replies: 8,
  roleplay: 15,
  casual: 15,
  done: 0,
}

// A unit is one thing the learner completes: a word, a question, a line to say.
const UNITS = {
  scene: () => 1,
  sounds: () => 1,
  tell: (lesson, step) => step.items.length,
  words: lesson => lesson.newWords.length,
  listen: lesson => lesson.newWords.length,
  replies: (lesson, step) => step.replies.length,
  roleplay: lesson => lesson.dialogue.filter(line => line.who === 'me').length,
  casual: () => 1,
  done: () => 0,
}

const sum = values => values.reduce((total, value) => total + value, 0)
const countUnits = (lesson, step) => UNITS[step.type](lesson, step)



export const getReviewMinutes = wordCount => (
  Math.ceil(wordCount * (SECONDS_PER_UNIT.listen + SECONDS_PER_UNIT.roleplay) / 60)
)



export function getPace(lesson, stepIndex = 0, unitsDone = 0) {
  const units = lesson.steps.map(step => countUnits(lesson, step))
  const seconds = lesson.steps.map((step, i) => {
    const left = i < stepIndex ? 0 : units[i] - (i === stepIndex ? unitsDone : 0)
    return left * SECONDS_PER_UNIT[step.type]
  })
  return {
    done: sum(units.slice(0, stepIndex)) + unitsDone,
    total: sum(units),
    minutesLeft: Math.ceil(sum(seconds) / 60),
  }
}
