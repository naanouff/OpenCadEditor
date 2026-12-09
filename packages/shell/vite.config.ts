import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import monacoEditorPluginPkg from 'vite-plugin-monaco-editor'
import { w3dtsMoteurPublicPlugin, w3dtsSourceAliases } from './vite.w3dts.ts'

const monacoEditorPlugin =
  typeof monacoEditorPluginPkg === 'function'
    ? monacoEditorPluginPkg
    : (monacoEditorPluginPkg as { default: typeof monacoEditorPluginPkg }).default

const ici = path.dirname(fileURLToPath(import.meta.url))
const occtWasm = path.resolve(ici, '../../vendor/occt-wasm')
const occtArtefacts = path.resolve(ici, 'occt')

function surchargeCamera(): Plugin {
  const fichiers: Record<string, string> = {
    buildCameraProjectionMatrix: path.resolve(ici, 'src/surcharges/buildCameraProjectionMatrix.ts'),
    OrbitalCameraController: path.resolve(ici, 'src/surcharges/OrbitalCameraController.ts'),
    WebGPUContext: path.resolve(ici, 'src/surcharges/WebGPUContext.ts'),
  }
  const surcharges = new Set(Object.values(fichiers).map((f) => f.replace(/\\/g, '/')))
  return {
    name: 'opencad-surcharge-camera',
    enforce: 'pre',
    resolveId(source, importer) {
      // Une surcharge importe l’original qu’elle étend.
      if (importer && surcharges.has(importer.split('?')[0]!.replace(/\\/g, '/'))) return null
      const base = source.split('?')[0]!.replace(/\\/g, '/')
      for (const [nom, cible] of Object.entries(fichiers)) {
        if (base.endsWith(`/${nom}.ts`) || base.endsWith(`/${nom}`)) return cible
      }
      return null
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    monacoEditorPlugin({ languageWorkers: ['editorWorkerService'] }),
    surchargeCamera(),
    w3dtsMoteurPublicPlugin(),
  ],
  resolve: {
    alias: [
      ...w3dtsSourceAliases(),
      {
        find: '@opencad/api-parametrique',
        replacement: path.resolve(ici, '../api-parametrique/src/index.ts'),
      },
      {
        find: '@opencad/format-opencad',
        replacement: path.resolve(ici, '../format-opencad/src/index.ts'),
      },
      {
        find: '@opencad/cadom',
        replacement: path.resolve(ici, '../../vendor/opencad/packages/cadom/src/index.ts'),
      },
      {
        find: '@opencad/kernel/cadomesh',
        replacement: path.resolve(
          ici,
          '../../vendor/opencad/packages/kernel/src/writeCadomesh.ts',
        ),
      },
      {
        find: '@opencad/kernel/ops',
        replacement: path.resolve(
          ici,
          '../../vendor/opencad/packages/kernel/src/opsDepuisFonction.ts',
        ),
      },
      {
        find: '@opencad/kernel/compiler',
        replacement: path.resolve(
          ici,
          '../../vendor/opencad/packages/kernel/src/compilerHistorique.ts',
        ),
      },
      {
        find: '@opencad/kernel/barrettes',
        replacement: path.resolve(
          ici,
          '../../vendor/opencad/packages/kernel/src/barrettesKernel.ts',
        ),
      },
      {
        find: '@opencad/kernel/elevation',
        replacement: path.resolve(
          ici,
          '../../vendor/opencad/packages/kernel/src/elevationCornes.ts',
        ),
      },
      {
        find: '@opencad/kernel/filet',
        replacement: path.resolve(ici, '../../vendor/opencad/packages/kernel/src/filetHelice.ts'),
      },
      {
        find: '@opencad/kernel/sketch',
        replacement: path.resolve(
          ici,
          '../../vendor/opencad/packages/kernel/src/sketchSolve.ts',
        ),
      },
      {
        find: '@opencad/kernel/polylines',
        replacement: path.resolve(
          ici,
          '../../vendor/opencad/packages/kernel/src/polylinesDepuisResolue.ts',
        ),
      },
      {
        find: '@opencad/kernel',
        replacement: path.resolve(ici, '../../vendor/opencad/packages/kernel/src/index.ts'),
      },
      {
        find: '@naanouff/occt-wasm/kernel/batch',
        replacement: path.resolve(occtWasm, 'js/kernel-batch.mjs'),
      },
      {
        find: '@naanouff/occt-wasm/kernel',
        replacement: path.resolve(occtArtefacts, 'occt-kernel.js'),
      },
      // Sources aliasées sous vendor/ : résoudre depuis le shell, pas depuis vendor/.
      {
        find: 'protobufjs',
        replacement: path.resolve(ici, 'node_modules/protobufjs'),
      },
    ],
    dedupe: ['react', 'react-dom', 'gl-matrix'],
  },
  optimizeDeps: {
    exclude: [
      '@opencad/api-parametrique',
      '@opencad/cadom',
      '@opencad/format-opencad',
      '@opencad/kernel',
      '@naanouff/w3dts-editor-ui',
      '@naanouff/occt-wasm/kernel',
    ],
  },
  assetsInclude: ['**/*.wasm'],
  worker: {
    format: 'es',
  },
  server: {
    fs: {
      allow: [path.resolve(ici, '../..')],
    },
  },
  test: {
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
})
