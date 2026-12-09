/**
 * Vérifie que vendor/w3dts est présent (sous-module) et utilisable pour le shell.
 */
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const w3dts = path.join(root, 'vendor', 'w3dts')
const core = path.join(w3dts, 'packages', 'core', 'src', 'index.ts')
const editorUi = path.join(w3dts, 'packages', 'editor-ui', 'src', 'index.ts')
const publicAssets = path.join(w3dts, 'packages', 'viewer-editor', 'public')

const missing = []
if (!existsSync(w3dts)) missing.push('vendor/w3dts')
if (!existsSync(core)) missing.push('vendor/w3dts/packages/core/src/index.ts')
if (!existsSync(editorUi)) missing.push('vendor/w3dts/packages/editor-ui/src/index.ts')
if (!existsSync(publicAssets)) missing.push('vendor/w3dts/packages/viewer-editor/public')

if (missing.length > 0) {
  console.error('vendor:check failed — missing:\n' + missing.map((m) => `  - ${m}`).join('\n'))
  process.exit(1)
}

const gitmodules = path.join(root, '.gitmodules')
if (existsSync(gitmodules)) {
  const text = readFileSync(gitmodules, 'utf8')
  if (!text.includes('vendor/w3dts')) {
    console.warn('vendor:check: vendor/w3dts present but not listed in .gitmodules')
  }
}

console.log('vendor:check ok — w3dts packages and viewer-editor/public found')
