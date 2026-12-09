/**
 * Alias sources et plugin d’assets publics pour consommer vendor/w3dts
 * sans fusionner les workspaces pnpm (modèle step-viewer).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AliasOptions, Plugin } from 'vite'

const ici = path.dirname(fileURLToPath(import.meta.url))
export const w3dtsPackages = path.resolve(ici, '../../vendor/w3dts/packages')
export const w3dtsCoreSrc = path.resolve(w3dtsPackages, 'core/src')
const editorUiSrc = path.resolve(w3dtsPackages, 'editor-ui/src')
const viewerEditorPublic = path.resolve(w3dtsPackages, 'viewer-editor/public')

/** Préfixes moteur réellement utiles au viewport OpenCad. */
const moteurPrefixes = ['/shaders/', '/shader-graphs/', '/graphs/'] as const

function pkg(name: string, entry = 'src/index.ts'): string {
  return path.resolve(w3dtsPackages, name, entry)
}

/** Specifiers `@naanouff/w3dts-*` → sources TypeScript du sous-module. */
export function w3dtsSourceAliases(): AliasOptions {
  return [
    {
      find: '@naanouff/w3dts-editor-ui/styles.css',
      replacement: path.resolve(editorUiSrc, 'styles.css'),
    },
    {
      find: /^@naanouff\/w3dts-editor-ui$/,
      replacement: path.resolve(editorUiSrc, 'index.ts'),
    },
    { find: '@w3dts-core-src', replacement: w3dtsCoreSrc },
    { find: '@naanouff/w3dts-core', replacement: pkg('core') },
    { find: '@naanouff/w3dts-logger', replacement: pkg('logger') },
    { find: '@naanouff/w3dts-vector-lines', replacement: pkg('vector-lines') },
    { find: '@naanouff/w3dts-text-mesh', replacement: pkg('text-mesh') },
    { find: '@naanouff/w3dts-animation', replacement: pkg('animation') },
    { find: '@naanouff/w3dts-loader-hdr', replacement: pkg('loader-hdr') },
    { find: '@naanouff/w3dts-input', replacement: pkg('input') },
  ]
}

function shouldServe(urlPath: string): boolean {
  return moteurPrefixes.some((prefix) => urlPath.startsWith(prefix))
}

function contentTypeFor(filePath: string): string {
  if (filePath.endsWith('.json')) return 'application/json'
  if (filePath.endsWith('.wgsl')) return 'text/plain; charset=utf-8'
  if (filePath.endsWith('.js')) return 'text/javascript'
  return 'application/octet-stream'
}

/**
 * Sert / copie uniquement shaders, shader-graphs et graphs depuis viewer-editor/public.
 * Ne remplace pas `publicDir` du shell.
 */
export function w3dtsMoteurPublicPlugin(): Plugin {
  let outDirAbs = path.resolve(ici, 'dist')

  return {
    name: 'opencad-w3dts-moteur-public',
    configResolved(config) {
      outDirAbs = path.resolve(config.root, config.build.outDir)
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const raw = req.url?.split('?')[0] ?? ''
        if (!raw || !raw.startsWith('/') || !shouldServe(raw)) {
          next()
          return
        }

        const decoded = decodeURIComponent(raw.replace(/^\//, ''))
        if (!decoded || decoded.includes('..')) {
          res.statusCode = 403
          res.end()
          return
        }

        const resolvedRoot = path.resolve(viewerEditorPublic)
        const filePath = path.resolve(path.join(viewerEditorPublic, decoded))
        if (!filePath.startsWith(resolvedRoot + path.sep) && filePath !== resolvedRoot) {
          res.statusCode = 403
          res.end()
          return
        }

        fs.stat(filePath, (err, st) => {
          if (err || !st.isFile()) {
            next()
            return
          }
          res.setHeader('Content-Type', contentTypeFor(filePath))
          fs.createReadStream(filePath).pipe(res)
        })
      })
    },
    closeBundle() {
      if (!fs.existsSync(viewerEditorPublic)) return
      for (const prefix of moteurPrefixes) {
        const rel = prefix.replace(/^\/|\/$/g, '')
        const from = path.join(viewerEditorPublic, rel)
        if (!fs.existsSync(from)) continue
        const to = path.join(outDirAbs, rel)
        fs.cpSync(from, to, { recursive: true })
      }
    },
  }
}
