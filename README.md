# Cockpit 2027

Application statique (aucun serveur, aucune dépendance) pour piloter l'année 2027 : missions du jour avec XP et série, objectifs, semaine, année, corps, budget, rêves, notes.

## Mise en ligne (GitHub Pages)
1. Crée un dépôt (ex. `Cockpit-2027`, ou `TEST-COCKPIT-2027-TEST` pour un test) et envoie tous les fichiers à la racine.
2. Settings → Pages → branche `main`, dossier `/ (root)`.
3. Ouvre l'URL puis « Ajouter à l'écran d'accueil ». L'app marche hors ligne.
Un dépôt dont le nom contient « test » utilise des données séparées (préfixe `test:`), comme tes autres sites de test.

## Données
- Enregistrées à chaque modification (localStorage) + copie de secours (IndexedDB) restaurée automatiquement si l'une est vidée.
- Propres à ton navigateur/appareil : exporte un .json chaque semaine (Réglages → Exporter). Un rappel s'affiche après 7 jours sans export.
- Pas de notifications : l'app n'en a pas besoin.

## Écosystème
Le cockpit apparaît dans la boussole 🧭 avec Routine, Multi-DA et LIFE-PROJECT (même navigateur). S'il détecte LIFE-PROJECT, il affiche ton capital et tes preuves passerelle (lecture seule).
Les chemins attendus sont `/Routine/`, `/Multi-DA/`, `/LIFE-PROJECT-LASR/` (ou les versions TEST). Modifie la fonction `eco()` de app.js si tes dépôts ont d'autres noms.

## Personnaliser
- DA : Réglages → 22 thèmes repris de Multi-DA.
- Missions, objectifs, périodes (cours / stage / partiels / vacances), événements, rêves : tout est modifiable avec ✎ ou en touchant l'élément.
- Année : changer `YR=2027` en haut de app.js pour une autre année.
