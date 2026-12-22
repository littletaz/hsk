import clips from './clips.json'

const RATE = { normal: 1, slow: 0.65 }

// Some browsers never send the "end" event. This limit stops a lesson from blocking.
const TIMEOUT_BASE = 2500
const TIMEOUT_PER_CHARACTER = 700

// The system lists novelty voices first, so the natural ones are named here.
const PREFERRED_VOICES = /Meijia|美佳|Google 國語|HsiaoChen/i

const synth = window.speechSynthesis

// One shared player: iOS allows sound without a tap only on an element already started by a tap.
const player = new Audio()
let currentRun = 0



function findVoice() {
  const voices = synth?.getVoices() ?? []
  const byLang = pattern => voices.find(voice => pattern.test(voice.lang))
  return voices.find(voice => PREFERRED_VOICES.test(voice.name))
    ?? byLang(/^zh[-_](Hant[-_])?TW/i)
    ?? byLang(/^(zh|cmn)[-_]?(Hans[-_])?CN/i)
}



// Resolves to false when the file cannot play, so the browser voice can replace it.
function playClip(clip, rate) {
  return new Promise(resolve => {
    player.onended = () => resolve(true)
    player.onerror = () => resolve(false)
    player.src = `${import.meta.env.BASE_URL}audio/${encodeURIComponent(clip.file)}?v=${clip.made}`
    player.defaultPlaybackRate = rate
    player.playbackRate = rate
    player.play().catch(() => resolve(false))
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

  const played = clip ? await playClip(clip, rate) : false
  if (!played && run === currentRun) await playBrowserVoice(text, rate)
  return run === currentRun
}



export function stop() {
  currentRun += 1
  player.pause()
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
