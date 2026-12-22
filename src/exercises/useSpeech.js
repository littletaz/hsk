import { onBeforeUnmount, ref } from 'vue'
import { speak, stop } from '../audio/speech.js'

const READING_PAUSE = 1100

// Stops the voice when the exercise closes, and tells the template when it plays.
export function useSpeech() {
  const playing = ref(false)
  let calls = 0
  let closed = false

  async function say(text, options) {
    const call = ++calls
    playing.value = true
    const finished = await speak(text, options)
    if (call === calls) playing.value = false
    return finished
  }

  // Plays a dialogue, with time to read after each line. Resolves to false when it is interrupted.
  async function sayDialogue(lines, { onStart, onEnd }) {
    for (const [index, { who, phrase }] of lines.entries()) {
      onStart(index)
      if (!(await say(phrase.trad, { who }))) return false
      onEnd(index)
      await new Promise(resolve => { setTimeout(resolve, READING_PAUSE) })
      if (closed) return false
    }
    return true
  }

  onBeforeUnmount(() => {
    closed = true
    stop()
  })

  return { playing, say, sayDialogue }
}
