# Configurateur de rayons

Outil pour tablette qui aide un représentant à composer un rayon de plomberie chez son client, au mètre près. En français, néerlandais et allemand.

1. **Magasin** : mètres disponibles (1 à 23).
2. **Besoins** : une question par famille.
3. **Équilibre** : l'outil propose quoi ajouter, retirer ou remplacer jusqu'au compte exact.
4. **Plan** : rayon à l'échelle, articles à leur place, export PDF, CSV et texte d'e-mail.

## Utiliser

Ouvrir `index.html` dans un navigateur : tout est dans ce seul fichier. Une fois hébergé en HTTPS, l'outil s'ajoute à l'écran d'accueil de la tablette et fonctionne ensuite hors ligne.

## Modifier

| Fichier | Contenu |
|---|---|
| `src/i18n.js` | Textes FR/NL/DE, familles, options |
| `src/app.js` | Moteur de métrage, dessin, PDF, écrans |
| `src/style.css` | Apparence |
| `src/data.json` | Articles et positions, générés depuis les plans Excel |

Après une modification : `python3 outils/construire.py` (régénère `index.html` et `sw.js`).

Si les plans Excel changent : `pip install openpyxl`, puis `python3 outils/extraire.py "dossier des plans"`, puis `python3 outils/construire.py`. L'extraction affiche les anomalies trouvées.

Test du moteur : `node tests/moteur.js`.

## Règles métier

- Les codes de modules (AB1, IN3, MSV1…) ne changent jamais, quelle que soit la langue.
- Les ensembles (AB2 + AB3, IN6 à IN9…) sont indivisibles.
- La somme des modules doit être égale au métrage du magasin.
- L'ordre de priorité des suggestions est provisoire : il ne repose pas sur des chiffres de vente. Il se change dans « Réglages ».

## À vérifier avec le siège

- HZ1 nouvel assortiment, position 52 : numéro d'article provisoire et code-barres manquant.
- MSV2 : codes-barres contradictoires pour 988717155 et 988722155.
- VZ2/VZ3 : position 22 notée « 2 » sur le plan (corrigée ici).

Les fichiers Excel et PDF d'origine ne sont pas dans ce dépôt.
