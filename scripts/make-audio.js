// Makes the mp3 of the approved lessons with Azure Speech. Only the missing or changed clips are sent.
// Run: npm run audio            (needs AZURE_SPEECH_KEY and AZURE_SPEECH_REGION)
//      npm run audio -- --list  (shows the clips, sends nothing)
//      npm run audio -- --standard  (HsiaoChen without HD, for a region that has no HD voice)
//      npm run audio -- --redo order-bubble-tea  (makes the clips of one id again)
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

const ROOT = new URL('../', import.meta.url)
const CONTENT = new URL('src/content/', ROOT)
const MANIFEST = new URL('src/audio/clips.json', ROOT)
const OUTPUT = new URL('public/audio/', ROOT)
const FORMAT = 'audio-24khz-96kbitrate-mono-mp3'

const { values: options } = parseArgs({
  options: {
    list: { type: 'boolean', default: false },
    standard: { type: 'boolean', default: false },
    redo: { type: 'string', multiple: true, default: [] },
  },
})

const VOICES = {
  me: options.standard ? 'zh-TW-HsiaoChenNeural' : 'zh-TW-HsiaoChen:DragonLatestNeural',
  them: 'zh-TW-YunJheNeural',
}

// The free tier allows about 20 requests per minute, so a refusal is normal: wait, then try again.
const MAX_TRIES = 10
const RETRY_DELAY = 10000

const sleep = ms => new Promise(resolve => { setTimeout(resolve, ms) })
const readJson = url => JSON.parse(readFileSync(url))



// Returns { key, id, who, text }. The key is what the player looks for.
function collectClips() {
  const words = new Map(readJson(new URL('words.json', CONTENT)).map(word => [word.id, word]))
  const phrases = new Map(readJson(new URL('phrases.json', CONTENT)).map(phrase => [phrase.id, phrase]))
  const clips = new Map()

  const add = (item, who) => {
    const key = `${who}:${item.trad}`
    clips.set(key, { key, id: item.id, who, text: item.trad })
  }

  for (const file of readdirSync(new URL('lessons/', CONTENT))) {
    const lesson = readJson(new URL(`lessons/${file}`, CONTENT))
    if (lesson.review?.verdict !== 'approved') {
      console.warn(`${lesson.id}: skipped, not approved by taiwan-editor`)
      continue
    }
    for (const id of lesson.newWords) {
      add(words.get(id), 'me')
      add(phrases.get(words.get(id).phrase), 'me')
    }
    for (const { who, phrase } of lesson.dialogue) add(phrases.get(phrase), who)
    for (const step of lesson.steps) {
      if (step.phrase) add(phrases.get(step.phrase), 'me')
      // Loose sounds of the first lessons: no entry in words.json.
      for (const { trad } of step.items ?? []) add({ id: `sound-${trad}`, trad }, 'me')
      if (step.after) add(phrases.get(step.after), 'me')
      for (const { phrase } of step.replies ?? []) add(phrases.get(phrase), 'them')
    }
  }
  for (const id of readJson(new URL('pocket.json', CONTENT))) add(phrases.get(id), 'me')
  return [...clips.values()]
}



const escapeXml = text => text.replace(/[<>&'"]/g, character => `&#${character.charCodeAt(0)};`)



async function synthesize(text, voice, tries = 1) {
  const { AZURE_SPEECH_KEY: key, AZURE_SPEECH_REGION: region } = process.env
  const response = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': key,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': FORMAT,
      'User-Agent': 'lesson-audio',
    },
    body: '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-TW">'
      + `<voice name="${voice}">${escapeXml(text)}</voice></speak>`,
  })
  if ((response.status === 429 || response.status >= 500) && tries < MAX_TRIES) {
    await sleep(Number(response.headers.get('retry-after')) * 1000 || RETRY_DELAY)
    return synthesize(text, voice, tries + 1)
  }
  if (!response.ok) {
    throw new Error(`Azure answered ${response.status} for ${voice}. ${await response.text()}`)
  }
  const audio = Buffer.from(await response.arrayBuffer())
  if (!audio.length) throw new Error(`Azure sent an empty file for ${voice}`)
  return audio
}



const manifest = existsSync(MANIFEST) ? readJson(MANIFEST) : {}
const clips = collectClips()
const isCurrent = clip => {
  const saved = manifest[clip.key]
  return saved?.voice === VOICES[clip.who]
    && existsSync(new URL(encodeURIComponent(saved.file), OUTPUT))
    && !options.redo.includes(clip.id)
}
const todo = clips.filter(clip => !isCurrent(clip))
const characters = todo.reduce((total, clip) => total + clip.text.length, 0)

for (const clip of todo) console.log(`${clip.who.padEnd(6)} ${clip.text}`)
console.log(`${todo.length} clip(s) to make out of ${clips.length}, ${characters} characters`)
if (options.list || !todo.length) process.exit()

if (!process.env.AZURE_SPEECH_KEY || !process.env.AZURE_SPEECH_REGION) {
  console.error('Set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION first.')
  process.exit(1)
}

mkdirSync(OUTPUT, { recursive: true })
try {
  for (const [index, clip] of todo.entries()) {
    const file = `${clip.id}-${clip.who}.mp3`
    const audio = await synthesize(clip.text, VOICES[clip.who])
    writeFileSync(new URL(encodeURIComponent(file), OUTPUT), audio)
    // "made" changes the URL, so a browser does not keep the old take.
    manifest[clip.key] = { file, voice: VOICES[clip.who], made: Date.now() }
    // Saved after each clip: an error in the middle loses nothing.
    writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, '\t')}\n`)
    if ((index + 1) % 20 === 0) console.log(`${index + 1} / ${todo.length}`)
  }
  console.log('Done')
} catch (error) {
  console.error(error.message)
  if (!options.standard) console.error('If this region has no HD voice, try: npm run audio -- --standard')
  process.exitCode = 1
}
