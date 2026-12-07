# VWB DEV.55 — Vérification des neuf règles CSS

## Objectif
Bloquer les effets graphiques du site sur le chrome VWB sans neutraliser les styles du site inspecté. Ces tests visent la DEV.55 (et non encore une version stable).

## Approche
- L'hôte de l'interface reste dans un Shadow DOM mais est placé dans le **top layer** natif Chromium par `popover="manual"` : il n'est plus soumis au compositing visuel des ancêtres (`html`).
- Cet hôte est un popover **non modal**, dont le fond est transparent aux pointeurs. Les commandes VWB internes restent interactives ; le site est accessible en Édition OFF.
- Neutralisation des transformations/filtres/opacité **uniquement sur l'hôte**.
- `html {zoom:…}` est compensé par l'inverse du zoom sur l'hôte VWB (`1 / zoom`), avec mise à jour sur mutations et surveillance périodique CSSOM. Aucun style du site n'est écrasé.
- Le système de restauration de VWB réaffiche le popover si un script du site retire/réinsère l'hôte.

## Tests Chromium headless (runtime VWB réel, Linux Chromium 144)

| Test | Règle sur le site | Déplacement du panneau / docks VWB |
|---|---|---:|
| T064 | `html { zoom:1.4!important }` | 0 px |
| T065 | `html { transform:scale(.85)!important }` | 0 px |
| T067 | `html { perspective:400px!important }` | 0 px |
| T078 | `:hover { filter:hue-rotate(180deg)!important }` | 0 px |
| T108 | `* { transform:scale(.85)!important }` | 0 px |
| T109 | `* { filter:grayscale(1)!important }` | 0 px |
| T110 | `* { backdrop-filter:blur(12px)!important }` | 0 px |
| T111 | `* { mix-blend-mode:difference!important }` | 0 px |
| T112 | `* { opacity:.5!important }` | 0 px |

Données : 29 assertions réussies, aucune assertion manquée, aucune exception JavaScript. Les 9 règles ont été appliquées **successivement**, sans modifier le CSS de la page.

Vérifications complémentaires : bascule Édition ON/OFF cliquable sous chaque règle, clic dans le site en Édition OFF, menu contextuel en Édition ON, `html.zoom` modifié dynamiquement, host rétabli après suppression, docks en mode responsive à 260px. Un test CSS isolé en popover a également vérifié les effets de compositing sur le rendu visible, pas seulement les rectangles de layout.

## Limites et points à valider sur VS Code
- Il s'agit de Chromium 144 sur Linux, pas de VS Code Chromium 150 sur macOS/Windows. La vérification réelle reste nécessaire.
- Le top layer a ses propres règles de superposition avec les `<dialog>` et popovers du site : contrôler les interactions lors de l'inspection de telles pages.
- Une transition CSS d'un site peut affecter temporairement son propre rendu ; VWB doit conserver ses dimensions. La détection des changements CSSOM non observables se fait au maximum toutes les ~800 ms.
- Ce correctif n'a pas d'effet sur la fermeture des DevTools natifs macOS lors d'un reload.
- Ne pas déclarer la 1.1.0 stable avant retour utilisateur sur les neuf tests et une passe ATLAS LAB.
