# Configurateur de rayons SCHÜTTE et KIRCHHOFF

À l'ouverture, on choisit la marque. **SCHÜTTE** : mur de robinetterie de 1 à 6 m. **KIRCHHOFF** : installation sanitaire (suite de ce document).

## Programme SCHÜTTE

- `src/schutte.js` : écrans, mur 3D, fiche produit en situation (évier, lavabo, douche, baignoire), recherche, PDF, liste Excel, e-mail, lien client (`#s=5-fr`, `#s=5s-fr` sans Hansgrohe, `#s=2b-fr` rayon bas). Cotes du meuble : `BH` (2,50 m) et `BB` (1,60 m).
- `outils/droite.mjs` : tourne les manettes latérales à droite, bec face au client.
- `outils/codes.py` : codes d'accès par client, chacun n'ouvre qu'une liste de prix.
- `src/robinets.js` : modèles 3D reconstitués d'après photo et déclinaisons de finition, pour les articles sans fichier 3D du fabricant.
- `schutte-donnees.js` : articles, photos, plans et modèles légers, produit par `outils/schutte.py`. Aucun prix dans ce fichier.
- `modeles/` : modèles détaillés, chargés quand on regarde un mètre ou un produit.
- Les prix nets et conseillés sont chiffrés dans `src/prix-chiffres.json` et ne s'affichent qu'avec le code commercial.

# Kirchhoff | Planification de rayon

Outil de composition de rayons sanitaires pour tablette, en français, néerlandais, allemand et anglais.

Cinq étapes, la vue 3D toujours au-dessus :

1. **Longueur** : on touche une règle graduée de 1 à 23 m.
2. **Familles** : on coche ce qu'on veut vendre. Le rayon se répartit tout seul sur la longueur (`compose` dans `src/app.js`).
3. **Mètres** : on choisit la longueur et l'assortiment de chaque famille. « Répartir automatiquement » remet le compte juste.
4. **Rayon** : vue d'ensemble. On ouvre une famille de près, ou « Modifier » pour changer son assortiment ou la retirer.
5. **Terminer** : client, vue d'ensemble PDF, dossier complet chiffré, liste CSV, e-mail avec le PDF joint.

- Toucher un rayon en 3D l'ouvre seul, toucher un produit affiche sa photo et sa fiche.
- Dans le zoom, « Comparer les tailles » montre les autres versions de la famille, plus petites ou plus grandes.
- Chaque mètre porte un panneau de 1 m x 40 cm avec le logo Kirchhoff et le nom de la famille (`sign` dans `src/rayon.js`).
- « Présenter » : vue de face, on avance avec les flèches, la glissière ou le doigt.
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

## Prix et espace commercial

Les listes sont dans le site, **chiffrées** (`src/prix-chiffres.json`), une clé par type de client. Sans code, le site montre les quantités, pas les prix.

- **Espace commercial** : le code ouvre toutes les listes sur l'appareil. On y prépare un rendez-vous (type de client, nom, magasin), on envoie un questionnaire, on contrôle les prix (Excel). « Commencer et verrouiller l'écran » ne garde que les prix de ce client.
- **Lien client** : ne porte que la clé de son type. **Fichier client** : même outil en un fichier, avec sa seule liste.
- Mise à jour : `CODE="…" python3 outils/prix.py gen=LISTE_FR.xlsx meno=LISTE_FR.xlsx pro=LISTE_FR.xlsx` (`pip install openpyxl cryptography`), puis `construire.py`. Avec le même code, les liens déjà envoyés restent valables. Le code ne doit jamais figurer dans ce dépôt.
- Quantité de première commande : colonne U.E. des listes (`src/quantites.json`), comptée à chaque position du plan. Un article absent des listes s'affiche « à confirmer ».

## E-mail et données personnelles

Rien n'est envoyé à un serveur. L'e-mail s'ouvre dans la messagerie de l'utilisateur : partage avec le PDF joint sur tablette et téléphone, brouillon `.eml` avec le PDF joint sur ordinateur. Objet : `KIRCHHOFF - client - magasin / lieu - métrage - …`. Chez le client, nom et contact ne sont pas enregistrés sur l'appareil. Chez le commercial, les projets restent sur son appareil. Si l'adresse du site change, modifier `SITE` dans `src/app.js`.

## Règles métier

- Les positions viennent des plans Excel, y compris les produits couchés (barres PEHD, tige filetée, ressorts) et les paniers grillagés. KU1, KU2, KU3, MSV1 et MSV2 sont dessinés sur 41 ou 42 colonnes dans Excel : ils sont ramenés à 1 m.
- Les codes de modules (AB1, IN3, MSV1…) ne changent jamais, quelle que soit la langue.
- Les ensembles (AB2 + AB3, IN6 à IN9…) sont indivisibles.
- Les documents sortent si la composition ne dépasse pas la longueur disponible. S'il reste de la place, l'outil le signale.
- Les illustrations, les emballages et les profondeurs sont indicatifs. Les positions et largeurs viennent des plans.
- Ordre d'implantation (réunion du 28/12/2026) : Installation, Évacuation, WC, Chauffage, Laiton, Cuivre à souder, Cuivre à sertir, Multicouche, Galvanisé, PEHD, Fixation de tubes, Tubes et barres. C'est l'ordre de `CATS` dans `src/i18n.js`.
- Si « Fixation de tubes » est cochée, les modules combinés (chauffage + fixation, cuivre + fixation) sont remplacés par leur version simple.
- Quand la place manque, `PK` dans `src/app.js` dit quelles familles passent en premier. Il ne repose pas sur des chiffres de vente.

## À vérifier avec le siège

- HZ1 nouvel assortiment, position 52 : numéro d'article provisoire et code EAN manquant.
- MSV2 : codes-barres contradictoires pour 988717155 et 988722155.
- VZ2/VZ3 : position 22 notée « 2 » sur le plan (corrigée ici).

Les fichiers Excel et PDF d'origine ne sont pas dans ce dépôt.
