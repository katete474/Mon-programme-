# AK – Ma journée sans risque

Application légère en français, conçue pour fonctionner localement sur Android.

## Fonctions disponibles
- Agenda quotidien avec activités, heures, lieux et notes.
- Calcul indicatif de l'heure de départ à partir de la durée de trajet saisie.
- Liste de vérification avant déplacement.
- Contact de confiance enregistré localement et appel via le téléphone.
- Bilan des activités terminées.
- Données enregistrées dans le stockage local de l'appareil.

## Vie privée et limites
Aucun compte, serveur, API distante ou synchronisation cloud n'est utilisé. Les données restent dans le stockage local de l'application. L'app ne connaît pas les incidents récents et ne peut pas envoyer d'alerte à distance sans réseau. Le calcul d'heure de départ ne garantit pas la durée réelle du trajet.

## APK Android
GitHub Actions compile un APK debug à chaque push sur `main`, ou manuellement via Actions > Build Android APK > Run workflow. Récupérer le fichier dans les artefacts de l'exécution terminée.

## Développement
`npm install` puis `npm run build`. Le projet Android Capacitor est généré par le workflow CI.