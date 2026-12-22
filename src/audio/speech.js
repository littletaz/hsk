import { ref } from 'vue'
import clips from './clips.json'
import { isUnlockPending, player, stopUnlocking, waitForUnlock } from './player.js'

const AUDIO_PATH = `${import.meta.env.BASE_URL}audio/`
const RESULTS = { ended: 'ended', failed: 'failed', blocked: 'blocked', interrupted: 'interrupted' }
// On a bad network, the browser voice takes over after this delay.
const START_TIMEOUT = 8000
const RATE = { normal: 1, slow: 0.65 }

// Some browsers never send the "end" event. This limit stops a lesson from blocking.
const TIMEOUT_BASE = 2500
const TIMEOUT_PER_CHARACTER = 700

// The system lists novelty voices first, so the natural ones are named here.
const PREFERRED_VOICES = /Meijia|美佳|Google 國語|HsiaoChen/i

const synth = window.speechSynthesis

let currentRun = 0
// True when the browser waits for a tap. The sound button then asks for it.
export const needsTap = ref(false)



function findVoice() {
  const voices = synth?.getVoices() ?? []
  const byLang = pattern => voices.find(voice => pattern.test(voice.lang))
  return voices.find(voice => PREFERRED_VOICES.test(voice.name))
    ?? byLang(/^zh[-_](Hant[-_])?TW/i)
    ?? byLang(/^(zh|cmn)[-_]?(Hans[-_])?CN/i)
}



// Resolves to one of the RESULTS.
function playClip(clip, rate) {
  return new Promise(resolve => {
    let timer = setTimeout(() => resolve(RESULTS.failed), START_TIMEOUT)
    const finish = result => {
      clearTimeout(timer)
      resolve(result)
    }
    player.onplaying = () => {
      clearTimeout(timer)
      stopUnlocking()
      needsTap.value = false
      const seconds = (player.duration || 0) / rate
      timer = setTimeout(() => resolve(RESULTS.failed), seconds * 1000 + START_TIMEOUT)
    }
    player.onended = () => finish(RESULTS.ended)
    player.onerror = () => finish(RESULTS.failed)
    // A phone call or a locked screen pauses the player and never sends "ended".
    player.onpause = () => { if (player.paused && !player.ended) finish(RESULTS.interrupted) }
    player.src = `${AUDIO_PATH}${encodeURIComponent(clip.file)}?v=${clip.made}`
    player.defaultPlaybackRate = rate
    player.playbackRate = rate
    player.play().catch(error => {
      if (error.name === 'NotAllowedError') finish(RESULTS.blocked)
      else if (error.name !== 'AbortError') finish(RESULTS.failed)
    })
  })
}



function playBrowserVoice(text, rate) {
  if (!synth) return Promise.resolve()
  return new Promise(resolve => {
    const utterance = new SpeechSynthesisUtterance(text)
    const timer = setTimeout(resolve, TIMEOUT_BASE + text.length * TIMEOUT_PER_CHARACTER)
    const finish = () => {
      clearTimeout(timer)
      resolve()
    }
    const voice = findVoice()
    if (voice) utterance.voice = voice
    utterance.lang = voice?.lang ?? 'zh-TW'
    utterance.rate = rate
    utterance.onend = finish
    utterance.onerror = finish
    synth.speak(utterance)
  })
}



// Resolves to true, or to false when stop() or another call interrupts it.
export async function speak(text, { slow = false, who = 'me' } = {}) {
  stop()
  const run = currentRun
  const rate = slow ? RATE.slow : RATE.normal
  const clip = clips[`${who}:${text}`]
  if (isUnlockPending()) await waitForUnlock()
  if (run !== currentRun) return false

  const result = clip ? await playClip(clip, rate) : RESULTS.failed
  if (run !== currentRun) return false
  needsTap.value = result === RESULTS.blocked
  if (result === RESULTS.failed) {
    player.pause()
    await playBrowserVoice(text, rate)
  }
  return run === currentRun && (result === RESULTS.ended || result === RESULTS.failed)
}



export function stop() {
  currentRun += 1
  if (!isUnlockPending()) player.pause()
  synth?.cancel()
}



// Voices load late in Chrome, so this waits for them once.
function hasChineseVoice() {
  if (!synth) return Promise.resolve(false)
  if (synth.getVoices().length) return Promise.resolve(Boolean(findVoice()))
  return new Promise(resolve => {
    const check = () => resolve(Boolean(findVoice()))
    synth.addEventListener('voiceschanged', check, { once: true })
    setTimeout(check, 1500)
  })
}



export const canSpeak = async () => Object.keys(clips).length > 0 || hasChineseVoice()
