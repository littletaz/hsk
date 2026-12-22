// Keeps only the characters used by the content: 27 MB becomes a few KB. Run: npm run fonts
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import subsetFont from 'subset-font'

const ROOT = new URL('../', import.meta.url)
const SOURCE = 'assets/fonts/ResourceHanRounded/ResourceHanRoundedTC-Heavy.ttf'
const TARGET = 'assets/fonts/han-rounded-tc-subset.woff2'
const INTERFACE_TEXT = '字牆'

const read = path => readFileSync(new URL(path, ROOT))
const content = ['words', 'phrases'].flatMap(name => JSON.parse(read(`src/content/${name}.json`)))
// The first lessons have loose sounds that are in no other file.
const sounds = readdirSync(new URL('src/content/lessons/', ROOT))
  .flatMap(file => JSON.parse(read(`src/content/lessons/${file}`)).steps)
  .flatMap(step => step.items ?? [])
const text = INTERFACE_TEXT + [...content, ...sounds].map(item => item.trad + (item.simp ?? '')).join('')

const subset = await subsetFont(read(SOURCE), text, { targetFormat: 'woff2' })
writeFileSync(new URL(TARGET, ROOT), subset)
console.log(`${TARGET}: ${new Set(text).size} characters, ${(subset.length / 1024).toFixed(1)} KB`)
