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

## Inspiré de Glow Year
- **Saisie rapide** (barre en haut) : écris une phrase, elle va au bon endroit. Exemples : `dentiste vendredi 15h30` (semaine), `cours UE 2.1 demain 9h-11h`, `dépense 12 café`, `revenu 300 bourse`, `épargne 50`, `victoire : stage validé`, `note : idée de poster`, `rêve : voyage au Japon`. Sans date ni heure, c'est rangé dans le vidage de tête.
- **Journée difficile** : chaque mission a une version facile (modifiable dans Réglages) qui compte moitié XP et garde ta série.
- **Aujourd'hui** : trois choses, batterie, vidage de tête, minuteur focus, journal.
- **Habitudes** : bracelet de perles du mois, tableau de la semaine, l'année en 52 carrés.
- **Objectifs** : rythme attendu, courbe et retard/avance (échéance modifiable).
- **Budget** : objectif d'épargne mensuel avec repère du rythme, répartition des dépenses.
- **Année** : peindre les jours avec des marqueurs (repos, voyage…), remplir tous les dimanches, compteurs.
- **Victoires** : pot des victoires + 12 médailles. **Bilan** : roue de la vie et bilan de semaine.
- **Réglages** : panneaux en verre, animation d'accueil, objectif d'épargne.

## Personnaliser
- DA : Réglages → 22 thèmes repris de Multi-DA.
- Missions, objectifs, périodes (cours / stage / partiels / vacances), événements, rêves : tout est modifiable avec ✎ ou en touchant l'élément.
- Année : changer `YR=2027` en haut de app.js pour une autre année.
