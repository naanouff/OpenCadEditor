# Standardisation OpenCadEditor sur les packages w3dts

OpenCadEditor ne doit contenir que le code métier CAO (session paramétrique, arbre de construction, esquisses / cotes, worker géométrique, grammaire de commandes, panneaux métier). Tout ce qui relève du moteur 3D, des overlays GPU, du chrome UI et des widgets d’édition génériques doit provenir des packages publics de `vendor/w3dts`, sur le même modèle d’hôte dédié que [`@naanouff/w3dts-step-viewer`](../../vendor/w3dts/packages/step-viewer/package.json) — et non en embarquant le store Unity de `@naanouff/w3dts-viewer-editor`.

Choix retenus :

- Workspace pnpm racine OpenCadEditor (`packages/*`) avec `vendor/w3dts` isolé (pas de workspace unique, pas de packages npm publiés pour l’instant).
- Upstream dans w3dts des briques non métier, puis purge du shell.

Le chrome actuel reste décrit dans [editor-ui.md](editor-ui.md). Le socle domaine (`Hote`, registres, port viewport) reste celui de [plan.md](plan.md).

```mermaid
flowchart TB
  subgraph opencad [OpenCadEditor métier uniquement]
    apiParam["@opencad/api-parametrique"]
    shellMetier["@opencad/shell Session Arbre Cotes Langage"]
    panneauxMetier["Panneaux métier React"]
    adaptateurCad["Adaptateur mince Viewport CAD"]
  end

  subgraph w3dts [Sous-module isolé vendor/w3dts]
    editorUi["@naanouff/w3dts-editor-ui + console Monaco"]
    viewerUi["@naanouff/w3dts-viewer-ui ViewCube Axes"]
    core["@naanouff/w3dts-core Camera LitProject"]
    overlays["@naanouff/w3dts-vector-lines + text-mesh"]
    logger["@naanouff/w3dts-logger"]
  end

  shellMetier --> apiParam
  shellMetier --> panneauxMetier
  shellMetier --> adaptateurCad
  panneauxMetier -->|"Specifiers publics"| editorUi
  panneauxMetier -.->|"Optionnel HUD"| viewerUi
  adaptateurCad -->|"Specifiers publics"| core
  adaptateurCad -->|"Specifiers publics"| overlays
  adaptateurCad -->|"Specifiers publics"| logger
```

## Frontière

| Dans OpenCadEditor | Via packages w3dts |
|--------------------|--------------------|
| Session, commandes, arbre, paramètres, scripts CAD | Moteur 3D (`core`, lumières, caméra, mesh…) |
| Géométrie / worker / maillage métier | Overlays (`vector-lines`, `text-mesh`) |
| Contenu des panneaux métier | Chrome UI (`editor-ui` : Dock, thème, `Panel`, `Icon`) |
| Bindings viewport ↔ document CAD | Modules génériques (input, loaders, extensions…) quand le besoin existe |
| Grammaire Monaco `opencad-commande` | Console Monaco générique (`editor-ui/monaco`) |

Règle : avant d’ajouter un fichier dans `packages/shell`, *est-ce du CAD OpenCad ?* Sinon → package w3dts existant, ou contribution upstream, pas une copie locale.

## État actuel et écarts

- Trois graphes pnpm disjoints sans racine : [`packages/shell/pnpm-lock.yaml`](../../packages/shell/pnpm-lock.yaml) et [`packages/api-parametrique/pnpm-lock.yaml`](../../packages/api-parametrique/pnpm-lock.yaml) sont séparés, sans `package.json` ni `pnpm-workspace.yaml` à la racine.
- Dépendances w3dts implicites et fragiles : [`packages/shell/package.json`](../../packages/shell/package.json) ne déclare aucun `@naanouff/w3dts-*`, ni `gl-matrix`, ni `@fontsource/open-sans`. [`packages/shell/src/viewportW3dts.ts`](../../packages/shell/src/viewportW3dts.ts) importe directement un chemin `.pnpm/@fontsource+open-sans@…`.
- Surcharges internes au moteur : [`packages/shell/src/surcharges/`](../../packages/shell/src/surcharges/) détournent les modules internes de `@naanouff/w3dts-core` via un plugin `resolveId` et un alias `@w3dts-core-src` dans [`packages/shell/vite.config.ts`](../../packages/shell/vite.config.ts).
- Duplication d’UI générique : [`packages/shell/src/TerminalMonaco.tsx`](../../packages/shell/src/TerminalMonaco.tsx) recopie la mécanique de [`ScriptPanel.tsx`](../../vendor/w3dts/packages/viewer-editor/src/ui/panels/ScriptPanel.tsx) (worker Monaco, historique, brouillon, synchro `data-theme`, Clear).
- Plombage RenderGraph fragile : `ProjetAnneau.configureRenderGraph` mute par nom interne les passes `'02_Opaques'`, `'07_FXAA'` et `skyboxParams` ; Vite écrase tout `publicDir` avec `viewer-editor/public`.
- Dérive du sous-module et de la doc : `vendor/w3dts` pointe sur une branche de fix Dock plutôt que strictement `develop` ; le README racine et des entrées anciennes du journal décrivent encore un état antérieur.

## Phase 1 — Workspace pnpm racine et liaison propre à `vendor/w3dts`

Sprint : [sprint-72-standardisation-w3dts-workspace.md](../sprints/sprint-72-standardisation-w3dts-workspace.md). Branche : `feature/standardisation-w3dts-workspace`.

Unifier OpenCadEditor sans fusionner son lockfile avec celui du sous-module.

1. Créer [`pnpm-workspace.yaml`](../../pnpm-workspace.yaml) contenant uniquement `packages/*` (exclure `vendor/**`).
2. Créer [`package.json`](../../package.json) à la racine avec les scripts unifiés : `dev`, `build`, `test`, `check` (`pnpm -r run …`) et `vendor:check` (état de `vendor/w3dts`).
3. Remplacer les lockfiles de `packages/shell` et `packages/api-parametrique` par un unique `pnpm-lock.yaml` racine ; laisser [`vendor/w3dts/pnpm-lock.yaml`](../../vendor/w3dts/pnpm-lock.yaml) isolé.
4. Dans [`packages/shell/package.json`](../../packages/shell/package.json) :
   - `@opencad/api-parametrique` en `"workspace:*"` ;
   - chaque package w3dts consommé via `"link:../../vendor/w3dts/packages/<pkg>"` : `core`, `editor-ui`, `logger`, `vector-lines`, `text-mesh` (et `viewer-ui` si ViewCube / axes) ;
   - `@fontsource/open-sans` et `gl-matrix` en dépendances directes.
5. Extraire la table d’alias sources dans [`packages/shell/vite.w3dts.ts`](../../packages/shell/vite.w3dts.ts) (convention step-viewer : sous-chemins CSS avant la racine du paquet).
6. Remplacer `publicDir: …/viewer-editor/public` par un plugin middleware / copy limité aux préfixes moteur (`/shaders/`, `/shader-graphs/`, `/graphs/`), inspiré de [`vite-viewer-editor-public.ts`](../../vendor/w3dts/packages/step-viewer/vite-viewer-editor-public.ts).
7. Importer la police depuis `@fontsource/open-sans/files/open-sans-latin-400-normal.woff?url`.

## Phase 2 — Upstream dans w3dts des briques non métier

Travail dans le dépôt w3dts (branche dédiée vers `develop`, Vitest + `pnpm lint` / `pnpm build`), puis mise à jour du gitlink `vendor/w3dts` sur `develop` (y compris le fix `EditorDock` des groupes vides).

### 2.1 Caméra dans `@naanouff/w3dts-core`

- Aligner `buildCameraProjectionMatrix` sur WebGPU depth `[0, 1]` via `mat4.orthoZO` (vérifier projection et raycast CPU de `editor` / `step-viewer`).
- Intégrer `setViewUp(up: vec3 | null)` et la préservation de `keepViewUp` au panoramique dans `OrbitalCameraController` et `ICameraController`.

### 2.2 Console Monaco dans `@naanouff/w3dts-editor-ui`

- Entrée secondaire `@naanouff/w3dts-editor-ui/monaco` (`monaco-editor` en peer optionnelle).
- Composant `CommandConsole` : instanciation Monaco, `Enter` / `Shift+Enter` / `Ctrl+Enter`, historique ↑↓ avec brouillon, synchro `data-theme` (`vs` / `vs-dark`), journal scrollable, Clear.

### 2.3 Présentation CAD dans `@naanouff/w3dts-core`

- Options déclaratives sur `LitAbstractProject` du type `scenePresentation?: { disableSkybox?; clearColor?; iblIntensity?; disableFxaa? }`, ou graphe CAD dédié type `/graphs/StepViewerGraph.json`, pour qu’aucun hôte n’ait à muter les passes par nom interne.
- Helper d’initialisation canvas (`waitForCanvasLayout` / bootstrap moteur léger) hors `viewer-editor`.

## Phase 3 — Purge et recentrage métier de `packages/shell`

Une fois le sous-module sur `develop` :

1. Supprimer [`packages/shell/src/surcharges/`](../../packages/shell/src/surcharges/), retirer `surchargeCamera()` et l’alias `@w3dts-core-src` de Vite.
2. Remplacer `TerminalMonaco.tsx` par un fichier métier léger (`langageOpenCad.ts` + wrapper `<CommandConsole />`) ne gardant que mots-clés, tokenizer `opencad-commande`, complétion et `storeShell.ligne(...)`.
3. Amincir `viewportW3dts.ts` : plus de mutations manuelles de passes ni `attendreTaille` maison ; logger via `@naanouff/w3dts-logger`.
4. Continuer les primitives `editor-ui` (`Panel`, `Icon`, `NumericStepper` pour l’édition future des paramètres) ; évaluer `viewer-ui` (`ViewAxesGizmo` / `ViewCube`) pour l’orientation CAO.

## Phase 4 — Garde-fous et documentation

1. Scripts `check` (`tsc --noEmit`) et `build` (`vite build`) sur `@opencad/shell` ; `check` sur `@opencad/api-parametrique`.
2. Test Vitest d’architecture dans `packages/shell/tests/` : aucun import relatif vers `vendor/w3dts`, aucun alias `@w3dts-*-src` ; seuls `@naanouff/w3dts-*` et `@opencad/*` sont permis.
3. Aligner le [README racine](../../README.md) (existence de `packages/api-parametrique` et `packages/shell`, workflow workspace) et [editor-ui.md](editor-ui.md) sur cette frontière.

## Hors périmètre

Ruban, historique Dockview, Electron, consommation de `@naanouff/w3dts-viewer-editor` comme hôte, packages npm publiés à la place du `link:` vers le sous-module.
