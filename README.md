# Kirchhoff | Planification de rayon

Outil de composition de rayons sanitaires pour tablette, en français, néerlandais et allemand.

- Questionnaire à choix multiples : le métrage disponible, puis une question par famille. La composition part de 0 m et s'allonge à chaque réponse.
- L'aperçu du rayonnage se met à jour en perspective ou de face, avec les articles à leur place.
- Si une longueur disponible est indiquée, l'outil propose les ajustements pour l'atteindre au mètre près.
- Toucher un article dans la vue 3D ouvre sa fiche. « Présenter » parcourt le rayon en plein écran.
- « Zoomer » isole un rayon, puis chaque produit.
- Documents : synthèse PDF, dossier complet avec plans de pose, liste CSV, texte d'accompagnement.

## Utiliser

Ouvrir `index.html` dans un navigateur : tout est dans ce seul fichier. Une fois hébergé en HTTPS, l'outil s'ajoute à l'écran d'accueil de la tablette et fonctionne ensuite hors ligne.

## Modifier

| Fichier | Contenu |
|---|---|
| `src/i18n.js` | Textes FR/NL/DE, familles, options |
| `src/app.js` | Calcul du métrage, interface, documents |
| `src/produits.js` | Illustrations des produits, d'après leur désignation |
| `src/photos.js` | Chargement des photos |
| `src/rayon.js`, `src/vue3d.js` | Rayon vu de face et en perspective |
| `src/style.css` | Apparence |
| `src/data.json` | Articles et positions, générés depuis les plans Excel |

Après une modification : `python3 outils/construire.py` (régénère `index.html` et `sw.js`).

Si les plans Excel changent : `pip install openpyxl`, puis `python3 outils/extraire.py "dossier des plans"`, puis `python3 outils/construire.py`. L'extraction affiche les anomalies trouvées.

Photos : si `src/photos.json` est présent, `construire.py` l'intègre à `index.html`. Ce fichier n'est pas dans le dépôt tant que Kirchhoff n'a pas donné son accord pour une publication ; sans lui, l'outil affiche des illustrations.

Test du moteur : `node tests/moteur.js`.

## Questionnaire client

« Envoyer le questionnaire » crée un lien personnel. Le client répond, puis « Envoyer la sélection » prépare un e-mail avec le résumé et un lien de retour, qui rouvre sa composition dans l'outil. Tout est contenu dans les liens : rien n'est stocké sur un serveur. Si l'adresse du site change, modifier `SITE` dans `src/app.js`.

## Règles métier

- Les codes de modules (AB1, IN3, MSV1…) ne changent jamais, quelle que soit la langue.
- Les ensembles (AB2 + AB3, IN6 à IN9…) sont indivisibles.
- Si une longueur disponible est fixée, la composition doit être de la même longueur pour sortir les documents.
- Les illustrations, les emballages et les profondeurs sont indicatifs. Les positions et largeurs viennent des plans.
- L'ordre de priorité des suggestions est provisoire : il ne repose pas sur des chiffres de vente. Il se change dans « Réglages ».

## À vérifier avec le siège

- HZ1 nouvel assortiment, position 52 : numéro d'article provisoire et code-barres manquant.
- MSV2 : codes-barres contradictoires pour 988717155 et 988722155.
- VZ2/VZ3 : position 22 notée « 2 » sur le plan (corrigée ici).

Les fichiers Excel et PDF d'origine ne sont pas dans ce dépôt.
