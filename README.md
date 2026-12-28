# Kirchhoff | Planification de rayon

Outil de composition de rayons sanitaires pour tablette, en français, néerlandais, allemand et anglais.

Cinq étapes, la vue 3D toujours au-dessus :

1. **Longueur** : on touche une règle graduée de 1 à 23 m.
2. **Familles** : on coche ce qu'on veut vendre. Le rayon se répartit tout seul sur la longueur (`compose` dans `src/app.js`).
3. **Mètres** : on choisit la longueur et l'assortiment de chaque famille. « Répartir automatiquement » remet le compte juste.
4. **Rayon** : vue d'ensemble. On ouvre une famille de près, on la déplace, ou « Modifier » pour changer son assortiment ou la retirer.
5. **Terminer** : client, synthèse PDF, dossier complet, liste CSV, e-mail.

- Toucher un rayon en 3D l'ouvre seul, toucher un produit affiche sa photo et sa fiche.
- Dans le zoom, « Comparer les tailles » montre les autres versions de la famille, plus petites ou plus grandes.
- Chaque mètre porte un panneau de 1 m x 40 cm avec le logo Kirchhoff et le nom de la famille (`sign` dans `src/rayon.js`).
- Type de client (Standard, Meno, ProCoop) : choisi à l'étape 1, rappelé par son logo.
- « Chercher un produit » couvre tout le catalogue et dit dans quel rayon il se trouve.
- « Annuler » revient en arrière, « Réinitialiser les rayons » vide tout sauf la longueur et le client.
- Les projets s'enregistrent automatiquement sur l'appareil.

## Utiliser

Ouvrir `index.html` dans un navigateur : tout est dans ce seul fichier. Une fois hébergé en HTTPS, l'outil s'ajoute à l'écran d'accueil de la tablette et fonctionne ensuite hors ligne.

Prévu pour tablette, ordinateur et téléphone, dans les deux sens. À la souris, les consignes disent « Cliquez » et l'envoi propose aussi Gmail et Outlook en ligne.

## Modifier

| Fichier | Contenu |
|---|---|
| `src/i18n.js` | Textes FR/NL/DE/EN, familles, options |
| `src/app.js` | Calcul du métrage, interface, documents |
| `src/produits.js` | Illustrations des produits, d'après leur désignation |
| `src/photos.js` | Chargement des photos |
| `src/prix.js` | Lecture des listes de prix Excel, sur l'appareil |
| `src/rayon.js`, `src/vue3d.js` | Rayon vu de face et en perspective |
| `src/style.css` | Apparence |
| `src/data.json` | Articles et positions, générés depuis les plans Excel |

Après une modification : `python3 outils/construire.py` (régénère `index.html` et `sw.js`).

Si les plans Excel changent : `pip install openpyxl`, puis `python3 outils/extraire.py "dossier des plans"`, puis `python3 outils/construire.py`. L'extraction affiche les anomalies trouvées.

Photos et désignations en quatre langues : `python3 outils/photos_offres.py OFFER_SHEET_DE.xlsx LISTE_FR.xlsx LISTE_NL.xlsx LISTE_DE.xlsx LISTE_EN.xlsx` (`pip install openpyxl opencv-python pillow`). À relancer après `extraire.py`. Les articles sont reliés par code EAN.

## Prix

Les listes Standard et Meno sont dans le site (`src/prix.json`), donc publiques. Mise à jour : `python3 outils/prix.py gen=LISTE.xlsx meno=LISTE.xlsx pro=LISTE.xlsx`, puis `construire.py`. Sur un appareil, « Menu », « Listes de prix » permet aussi de remplacer une liste sans toucher au site ; un fichier chargé au mauvais endroit est refusé. La quantité de première commande est la colonne U.E. des listes, comptée une fois par article. Le questionnaire montre au client les prix du type choisi à l'envoi.

## Questionnaire client

« Envoyer le questionnaire à un client » crée un lien personnel. Le client répond, puis « Envoyer la sélection » prépare un e-mail avec le résumé et un lien de retour, qui rouvre sa composition dans l'outil. Tout est contenu dans les liens : rien n'est stocké sur un serveur. Si l'adresse du site change, modifier `SITE` dans `src/app.js`.

## Règles métier

- Les positions viennent des plans Excel, y compris les produits couchés (barres PEHD, tige filetée, ressorts) et les paniers grillagés. KU1, KU2, KU3, MSV1 et MSV2 sont dessinés sur 41 ou 42 colonnes dans Excel : ils sont ramenés à 1 m.
- Les codes de modules (AB1, IN3, MSV1…) ne changent jamais, quelle que soit la langue.
- Les ensembles (AB2 + AB3, IN6 à IN9…) sont indivisibles.
- Les documents sortent si la composition ne dépasse pas la longueur disponible. S'il reste de la place, l'outil le signale.
- Les illustrations, les emballages et les profondeurs sont indicatifs. Les positions et largeurs viennent des plans.
- L'ordre de priorité des suggestions est provisoire : il ne repose pas sur des chiffres de vente. Il se change dans « Réglages ».

## À vérifier avec le siège

- HZ1 nouvel assortiment, position 52 : numéro d'article provisoire et code-barres manquant.
- MSV2 : codes-barres contradictoires pour 988717155 et 988722155.
- VZ2/VZ3 : position 22 notée « 2 » sur le plan (corrigée ici).

Les fichiers Excel et PDF d'origine ne sont pas dans ce dépôt.
