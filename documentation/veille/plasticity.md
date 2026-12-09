# Plasticity — analyse produit

Fiche de veille. Plasticity est un modeleur **direct** (solides et surfaces NURBS), pas un CAD paramétrique à arbre de features. Ce qui peut donner une impression « paramétrique », ce sont surtout les **cotes / Dimension** qui fixent des valeurs absolues sur la géométrie affichée, sans régénération d’historique.

Vocabulaire de référence : [modelisation-parametrique.md](modelisation-parametrique.md). Entrée courte dans [existant.md](existant.md) ; gestes retenus dans [modeleur-ideal.md](modeleur-ideal.md).

Sources principales : [plasticity.xyz](https://www.plasticity.xyz/), [FAQ](https://www.plasticity.xyz/faq), [product tour](https://www.plasticity.xyz/product), [manuel](https://doc.plasticity.xyz/), commande [Dimension](https://doc.plasticity.xyz/common/dimension). Prix et formats : état du site au moment de la fiche (vérifier avant décision d’achat).

## Identité

| | |
|--|--|
| Éditeur | Plastic Software LLC |
| Fondateur | Nick Kallen |
| Slogan | « CAD for artists » / solid & surface modeling, no subscription |
| Plateformes | Windows 10+, macOS 12+ (Intel / Apple Silicon), Linux (Ubuntu 22+) |
| Première version commerciale | ~2023 (après beta publique) |
| Documentation | [doc.plasticity.xyz](https://doc.plasticity.xyz/) |
| Communauté | Discord (support, releases) ; Canny (roadmap / feature requests) |

Logiciel de bureau. Pas d’iPad / Android ; pas d’édition dans le navigateur.

## Positionnement

Plasticity se vend comme **complément** aux CAD à historique : l’arbre de features force souvent à désactiver des opérations solides/surfaces avancées pour rester robuste ; Plasticity n’a pas cette contrainte et expose Parasolid (et xNURBS en Studio) pour des formes précises rapidement.

Audiences revendiquées : design véhicule / industriel, hard-surface jeu vidéo, concept art, makers. Ce n’est pas un PLM, ni un outil d’assemblages contraints, ni une chaîne CAM / simulation.

## Paradigme : direct, pas paramétrique

La FAQ le dit explicitement : contrairement aux outils paramétriques (contraintes, feature trees, design history), Plasticity laisse modifier le modèle **directement**, à tout moment.

| Notion ([vocabulaire](modelisation-parametrique.md)) | Plasticity |
|------------------------------------------------------|------------|
| Feature tree / historique ordonné | Non |
| Contraintes d’esquisse persistantes + solveur | Non |
| Paramètres nommés qui reconstruisent la pièce | Non |
| Configurations / familles de cotes | Non |
| Édition directe (pousser face, boolean, fillet) | Oui — cœur du produit |
| Cote absolue sur géométrie affichée (Dimension) | Oui — sans arbre |
| Solide / surface exacte (B-Rep NURBS) | Oui — Parasolid |
| Surfacing Class-A (xNURBS, Align, etc.) | Oui — licence Studio |

Conséquence : changer une cote **ne reconstruit pas** une chaîne de dépendances. On obtient une édition locale immédiate. Pour une famille de pièces pilotée par variables, Creo / Fusion / FreeCAD / `.cadompart` restent le bon paradigme.

## Cotes et dimensions

Angle fort pour qui cherche de la précision sans lourdeur d’arbre.

### Dimension (`=` / Command Palette)

D’après le [manuel Dimension](https://doc.plasticity.xyz/common/dimension), on sélectionne puis on saisit une valeur absolue. Cibles typiques :

| Cible | Mode de sélection |
|-------|-------------------|
| Côtés d’un rectangle (courbe) | Edge |
| Diamètre cercle / arc | Edge |
| Diamètre cylindre | Face |
| Diamètre sphère | Solid |
| Arêtes d’un cube | Solid |
| Rayon de fillet | Face |
| Distance entre plans | Face |

Flux : afficher la cote → Tab pour saisir → Tab pour passer d’une cote à l’autre → Enter. La géométrie se met à jour tout de suite.

### Measure

Annotations de distance entre points ; elles se mettent à jour quand le modèle bouge (introduites notamment autour de la 1.4). Ce n’est pas un PMI d’intention de fabrication au sens NX, mais une aide de précision dans le viewport.

### Limites

- Pas de variables partagées (`largeur = 40`) branchées sur plusieurs opérations.
- Pas de « changer l’extrusion n°3 et tout recalcule ».
- Certaines cotes se posent clairement à la création ; l’édition ultérieure passe parfois par Dimension, move/snap, ou reconstruction locale.

Hypothèse utile pour OpenCadEditor : le **geste** (sélection → valeur → feedback immédiat) est ce que les utilisateurs aiment ; la **persistance d’intention** reste du côté `.cadompart`.

## UX et flow

Plasticity reprend des conventions familières aux modeleurs poly (surtout Blender) :

- sélection vertex / edge / face / objet ;
- presets de navigation (Blender, Maya, MoI, 3ds Max, Fusion, Rhino, etc.) ;
- widgets contextuels, panneaux popup, command palette ;
- push / pull / offset de faces et arêtes ;
- booleans (union, soustraction, intersection) fiabilisés par Parasolid ;
- fillets / chamfers avec options esthétiques ;
- arrays linéaires, radiaux, grille ;
- plans de construction, snapping (milieux, tangentes, guides).

Le bénéfice ressenti : peu de friction, pas d’arbre à « réparer » après une opération trop agressive. Le coût : on ne rejoue pas le modèle ; on le sculpte en B-Rep.

Ponts DCC : **Blender bridge** (Indie et Studio) ; guides Cinema 4D dans le manuel.

## Précision CAD sans lourdeur engineering

### Stack géométrique

| Composant | Rôle |
|-----------|------|
| **Parasolid** | Noyau B-Rep : booleans, fillets, opérations solides exactes (même famille que SolidWorks, NX, Shapr3D) |
| **HOOPS Exchange** | Traduction de formats CAD (import/export fidèle entre kernels) |
| **xNURBS** (Studio) | Surfacing variationnel G0/G1/G2 ; Align, Square, Refit Face, Explicit Control ; normalement add-on payant ailleurs (~400 USD cité par Plasticity pour Rhino/SW) |
| **PolySplines** (Studio) | Conversion mesh → NURBS G2, patches plus propres pour la suite |

Pas de simulation, pas de CAM intégré, pas d’assemblage avec contraintes de mécanisme. La « précision » est celle du solide/surface exact, pas celle d’une usine PLM.

### Outils surfaces / contrôle qualité (surtout Studio / versions récentes)

- blends xNURBS, Align surfaces avec continuité mesurée ;
- Measure Continuity, Measure Curvature (combs) ;
- CV editing (degré, spans) ;
- section analysis view ;
- export hidden-line SVG (traits visibles / cachés, hachures).

xNURBS : Windows et Mac seulement (dépendance tierce ; Linux peu probable à court terme d’après la FAQ).

## Interop et pipeline

| Tier | Import notable | Export notable | Extra |
|------|----------------|----------------|-------|
| Trial | STEP, mesh (OBJ/STL/…), images, SVG… | OBJ, STL (basse rés. / watermarks) | Non commercial |
| Indie | + Parasolid `x_t` / `x_b`, FBX | + STEP, Parasolid, 3MF, SVG | Blender bridge |
| Studio | + Rhino 3dm, IGES, SAT, DXF/DWG (Windows) | + SAT, IGES | xNURBS, PolySplines, beta 12 mois |

Rôle typique : concept / hard-surface / surfacing rapide → export STEP ou Parasolid vers CAD engineering, ou mesh vers Blender / jeu.

## Offre (indicatif)

- **Trial** 30 jours, non commercial, fonctionnalités limitées.
- **Indie** ~175 USD : licence individuelle, jusqu’à 2 machines, commercial OK, maj 12 mois.
- **Studio** ~299 USD : jusqu’à 4 machines, outils pro / Class-A, formats élargis, beta. Obligatoire si société > 10 employés (règle affichée).
- **Perpétuel** : on garde la dernière version installée pendant la fenêtre de maintenance ; renouvellement manuel (pas d’abonnement auto). Fenêtre de renouvellement limitée (sinon rachat plein tarif).
- **Enterprise** : support, air-gap, custom.
- Activations node-locked, usage strictement individuel (pas de partage de licence entre personnes).
- Remboursement 14 jours ; licences académiques Indie sur demande.

Vérifier montants et conditions sur le site avant toute décision.

## Forces et limites

**Forces**

- Vitesse de création et d’itération (flow type DCC).
- Booleans et fillets Parasolid sur géométries denses / sculpturales.
- Rapport prix / stack (Parasolid + optionnellement xNURBS) face aux suites industrielles.
- Licence perpétuelle, offline.
- Pont Blender et export STEP pour pipelines mixtes.

**Limites**

- Pas d’intention paramétrique persistante (pas de rebuild d’arbre).
- Pas d’assemblages contraints, PLM, mise en plan complète, CAM, simu.
- Surfacing avancé réservé Studio ; xNURBS absent de Linux.
- Licence individuelle node-locked (peu adaptée au partage machine/équipe sans Enterprise).
- Équipe petite : rythme ~2–3 maj majeures / an ; Discord comme canal principal.

## Leçons pour OpenCadEditor

1. **Ne pas confondre cote live et paramétrique.** Dimension Plasticity = édition directe cotée. `.cadompart` = intention + rebuild noyau. Les deux gestes peuvent coexister dans l’UI ; ils ne sont pas la même vérité document.
2. **UX à retenir** : sélection V/E/F familière, commande cote courte (`=`), feedback immédiat, booleans/fillets qui « marchent » sans pédagogie d’arbre. Cible d’ergonomie, pas de copie de paradigme.
3. **Pont conceptuel déjà dans la veille** : « édition directe d’un solide importé sans arbre » (NX / Solid Edge) dans [modeleur-ideal.md](modeleur-ideal.md). Plasticity est l’exemple grand public de ce geste, poussé jusqu’au surfacing Class-A, sans jamais reposer sur un history tree.
4. **Kernel** : Plasticity prouve qu’un shell « artiste » peut envelopper un noyau industriel. OpenCadEditor vise un noyau OpenCAD + formats ouverts ; la leçon est produit/UX, pas « licence Parasolid ».
5. **Complémentarité pipeline** : un modeleur direct excellent exporte du STEP ; OpenCadEditor / OpenCAD portent l’assemblage (`.cadom`) et l’intention (`.cadompart`). Hypothèse : Plasticity reste un outil amont ou parallèle, pas un concurrent direct de la doctrine OpenCAD.

## Lecture en une phrase

Plasticity = **précision B-Rep + flow DCC + cotes absolues**, sans arbre. OpenCadEditor = **intention paramétrique + assemblage ouvert**, avec une UI qui peut s’inspirer du flow Plasticity sans abandonner `.cadompart`.
)