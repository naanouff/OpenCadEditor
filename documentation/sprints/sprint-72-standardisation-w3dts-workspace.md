# Sprint 72 — workspace pnpm et liaison w3dts

Code la **phase 1** de [standardisation-w3dts.md](../shell/standardisation-w3dts.md). Branche : `feature/standardisation-w3dts-workspace`.

Prérequis : plan consignné (2026-12-09). Suite : phase 2 = upstream dans le dépôt w3dts ; phases 3–4 = purge shell après sync `vendor/w3dts`.

## But

OpenCadEditor a un workspace pnpm racine (`packages/*`) avec un seul lockfile. Les packages `@naanouff/w3dts-*` consommés sont déclarés explicitement (lien vers le sous-module isolé). Plus de chemin `.pnpm/@fontsource+…` ni de `publicDir` qui avale tout `viewer-editor/public`.

## Périmètre

1. Créer `pnpm-workspace.yaml` (`packages/*` seulement ; `vendor/**` exclu) et `package.json` racine (`dev`, `build`, `test`, `check`, `vendor:check`).
2. Unifier les lockfiles OpenCad (`packages/shell`, `api-parametrique`, `format-opencad`, `mcp`, …) en un `pnpm-lock.yaml` racine ; laisser `vendor/w3dts/pnpm-lock.yaml` intact.
3. Dans `packages/shell/package.json` : `@opencad/*` en `workspace:*` (ou `link:` pour `vendor/opencad` si hors workspace) ; déclarer `@naanouff/w3dts-core`, `editor-ui`, `logger`, `vector-lines`, `text-mesh` (et deps transitives déjà aliasées) via `link:../../vendor/w3dts/packages/<pkg>` ; ajouter `@fontsource/open-sans` et `gl-matrix`.
4. Extraire les alias Vite sources w3dts dans `packages/shell/vite.w3dts.ts` (sous-chemins CSS avant la racine du paquet).
5. Remplacer `publicDir: …/viewer-editor/public` par un plugin limité aux préfixes moteur (`/shaders/`, `/shader-graphs/`, `/graphs/`), modèle step-viewer.
6. Importer la police Open Sans depuis `@fontsource/open-sans/...woff?url` dans le viewport.
7. Smoke : `pnpm install` à la racine, `pnpm -r test` (au moins api + shell si PAT sous-modules), `pnpm --filter @opencad/shell dev` affiche encore le viewport.

Hors sprint : upstream caméra / Monaco / LitAbstractProject dans w3dts (phase 2) ; suppression de `src/surcharges/` (phase 3) ; test d’architecture d’imports (phase 4).

## Terminé quand

- [x] `pnpm-workspace.yaml` et `package.json` racine existent ; un seul lockfile OpenCad à la racine.
- [x] `packages/shell/package.json` déclare les `@naanouff/w3dts-*` utilisés et plus aucun import ne pointe vers `vendor/w3dts/node_modules/.pnpm/…`.
- [x] Alias Vite centralisés dans `vite.w3dts.ts` ; assets publics moteur via plugin ciblé.
- [x] `pnpm install` + tests pertinents verts ; `pnpm --filter @opencad/shell build` OK.
- [x] Journal et [standardisation-w3dts.md](../shell/standardisation-w3dts.md) notent la phase 1 faite.

## Fait

Codé le 2026-12-09. Workspace pnpm racine (`packages/*`), deps w3dts en `link:`, opencad vendor en `file:`, police `@fontsource/open-sans`, plugin assets `/shaders|shader-graphs|graphs/`. CI install racine. 220 tests shell verts.
