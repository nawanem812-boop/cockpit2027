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
Le cockpit apparaît dans la boussole 🧭 avec Routine, Programme Major de Promo (Multi-DA) et LIFE-PROJECT (même navigateur). S'il détecte LIFE-PROJECT, il affiche ton capital et tes preuves passerelle (lecture seule).
Dans Réglages → Écosystème, choisis les apps reliées : **Test** (TEST-ROUTINE-TEST, TEST-MULTI-DA-TEST, TEST-LIFEPROJECT-TEST) ou **Production** (Routine, Multi-DA, LIFE-PROJECT-LASR), et change l'adresse de chaque app si ton dépôt porte un autre nom (ex. `ma-journ-e-DA-test`). Aucun fichier à modifier.

## Personnaliser
- DA : Réglages → 22 thèmes repris de Multi-DA.
- Missions, objectifs, périodes (cours / stage / partiels / vacances), événements, rêves : tout est modifiable avec ✎ ou en touchant l'élément.
- Année : changer `YR=2027` en haut de app.js pour une autre année.
