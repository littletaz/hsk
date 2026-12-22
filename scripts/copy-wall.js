// The wall is made of plain scripts that Vite does not bundle, so this copies it next to the build.
import { cpSync } from 'node:fs'
import { basename } from 'node:path'

const WALL_PATHS = ['wall.html', 'style.css', 'data', 'assets',
  'src/card.js', 'src/dev-tools.js', 'src/wall.js', 'src/app.js']
// Only the font script reads this 27 MB source.
const IGNORED = 'ResourceHanRoundedTC-Heavy.ttf'
const output = process.env.BUILD_DIR ?? 'dist'

for (const path of WALL_PATHS) {
  cpSync(path, `${output}/${path}`, { recursive: true, filter: source => basename(source) !== IGNORED })
}
