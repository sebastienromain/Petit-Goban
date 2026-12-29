# Petit Goban

Apprendre le go, du 5 × 5 au 19 × 19 : leçons, exercices, parties guidées par un sensei, sur un goban en 3D. Version adulte et version enfant, en neuf langues : français, anglais, chinois simplifié et traditionnel, japonais, coréen, allemand, russe, espagnol. Tout fonctionne sans connexion une fois l'application installée.

![Une partie avec le sensei](pwa/captures/large.jpg)

## Installer sur un téléphone

L'adresse de l'application est affichée dans **Settings, Pages** du dépôt, une fois la mise en ligne faite.

- **Android** : ouvrir l'adresse dans Chrome, puis toucher « Installer » en haut de la page.
- **iPhone, iPad** : ouvrir l'adresse dans Safari, toucher Partager, puis « Sur l'écran d'accueil ».
- **Ordinateur** : bouton « Installer » dans Chrome ou Edge, « Ajouter au Dock » dans Safari.

La progression est gardée dans l'appareil, pour cette adresse. Changer d'adresse, c'est repartir de zéro.

## Mettre en ligne

**GitHub Pages** : dans Settings, Pages, choisir la source « GitHub Actions » (une seule fois). Chaque changement de `main` est ensuite vérifié, assemblé et mis en ligne.

**Ailleurs (Cloudflare, Netlify…)** : `python3 pwa/build.py` crée le dossier `petit-goban-pwa` et son zip, à déposer tels quels sur un hébergement en HTTPS. Un sous-dossier convient.

## Le code

Pas de compilation ni de dépendance à installer : du JavaScript, du CSS et three.js.

| Fichiers | Rôle |
| --- | --- |
| `app.js` | écrans, leçons, parties |
| `scene.js`, `photo.js`, `lumiere.js` | goban, pierres, rendu photographique |
| `jardin.js`, `piece.js`, `paysage.js`, `ciel.js`, `heure.js`, `meteo.js` | salle, jardin, mont Fuji, vrai ciel étoilé, heure et météo du lieu |
| `nature.js`, `nature/` | arbres, roches, massifs, bambous, herbes et lanternes du jardin, modélisés dans Blender |
| `blender/` | les scripts qui les fabriquent, d'après photos (`pip install bpy scipy pillow`, puis `charpente.py`, `aiguilles.py`, `arbres.py`, `rameaux.py`, `mineral.py`, et `emballer.py <dossier du jeu>`) |
| `engine.js`, `cerveau.js`, `cerveau-lien.js`, `maitre.js` | règles, réseau de KataGo, adversaires |
| `sensei.js`, `coach.js`, `parole.js`, `lexique.js` | explications du sensei |
| `livre.js`, `livre/` | le livre « La pierre et le vide » : textes, diagrammes vérifiés, et `node livre/construire.js` pour le réécrire |
| `scan.js`, `compte.js` | compter une partie d'après une photo du goban, sur l'appareil |
| `regles.js` | règles de comptage : française, chinoise, américaine, japonaise, coréenne |
| `duel.js`, `reseau.js` | parties à deux, sur place ou à distance |
| `langue.js`, `langues/` | les langues : le français des fichiers fait foi, `langues/<code>.json` donne la traduction de chaque texte |
| `pwa/` | application installable : manifeste, hors connexion, invitation à installer |

Langues : `node langues/outil.js` fabrique les fichiers traduits dans `l/` et signale les textes restés en français (`python3 pwa/build.py` le fait aussi). Après un changement de texte en français, sa traduction est à reprendre dans chaque `langues/<code>.json`. Pour ajouter une langue : un nouveau fichier JSON, et son nom dans `LANGUES`, au début de `langue.js`.

Vérifications : `node test.js`, `node test-capture.js`, `node test-duel.js`, `node test-photo.js`.

## Crédits

Réseau de neurones de [KataGo](https://github.com/lightvector/KataGo), de David J Wu (lightvector). Musique, estampe, polices, étoiles et bibliothèques : voir [LICENCES.txt](LICENCES.txt).
