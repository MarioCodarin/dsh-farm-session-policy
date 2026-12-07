import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import YAML from 'yaml'

const root = process.cwd()
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const patches = manifest?.dsh?.bundle?.patch
if (!Array.isArray(patches) || patches.length === 0) {
  throw new Error('manifest has no dsh.bundle.patch list')
}
for (const relative of patches) {
  const patch = YAML.parse(readFileSync(join(root, relative), 'utf8'), {
    customTags: [{ tag: 'tag:yaml.org,2002:js', resolve: (value) => value }],
  })
  if (!Array.isArray(patch) || patch.length === 0) {
    throw new Error(`${relative} is not a non-empty patch list`)
  }
  for (const row of patch) {
    if (!row || typeof row !== 'object' || !('insert' in row || 'id' in row)) {
      throw new Error(`${relative} contains an invalid patch row`)
    }
  }
}
console.log(`ok ${manifest.name}: ${patches.length} patch file(s)`)
