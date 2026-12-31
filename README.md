# AK – Ma journée sans risque

Application Android légère de suivi menstruel, avec interface en français et fonctionnement hors connexion.

## Fonctions
- Enregistrement du premier jour des règles et historique local.
- Réglage de la durée habituelle du cycle et des règles.
- Estimation indicative de la prochaine menstruation, de l'ovulation et de la fenêtre fertile.
- Bouton « Vérifier ma journée » pour afficher une explication correspondant à la date choisie.
- Données conservées sur le téléphone, sans compte, serveur ni API distante.

## Sécurité médicale
Les dates et fenêtres fertiles sont des estimations calendaires et ne permettent jamais de déclarer un jour « sans risque ». L'ovulation peut varier, même avec des cycles habituellement réguliers. Cette application ne constitue pas une méthode contraceptive et ne remplace pas les conseils d'un professionnel de santé. Elle recommande une contraception fiable lorsqu'une grossesse n'est pas souhaitée.

## Compilation Android
Chaque push sur `main` lance GitHub Actions et construit un APK Android debug. Dans le dépôt, ouvrir **Actions**, sélectionner **Build Android APK**, puis télécharger l'artefact `AK-Ma-journee-sans-risque-APK` lorsque la compilation est terminée.

## Développement
`npm install` puis `npm run build`.
