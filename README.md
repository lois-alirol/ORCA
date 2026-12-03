# ORCA

ORCA est logiciel et **Outil** interne utilisé par les restaurants dans un objectif de **Référencement** de la **Carte** et des **Allergènes** propres à chaque restaurant 

## Stack Utilisée

- **JavaScript** : langage
- **NodeJS** : runtime javascript pour pouvoir exécuter sans navigateur
- **Express** : serveur web
- **Drizzle** : ORM léger proche du SQL.
- **SQLite** : bdd, pas besoin de dépendances,  stockée dans un fichier.
- **Handlebars** : Moteur de Template. 
- **Passport.js** : Authentification
- **Multer** : Upload de fichiers

## Prérequis

Pour pouvoir correctement lancer le serveur web, vous devez avoir d'installé : 

- Node v26.9.0 ou supérieur 
- npm v11.19.1 ou supérieur

Méthode Docker :
- Docker Engine
- Docker Compose

## Lancement

Vous pouvez lancer l'application soit en utilisant NodeJS directement sur votre machine, soit en utilisant l'image Docker

### Méthode Classique

1. Cloner ce dépôt github

```shell
git clone https://github.com/lois-alirol/ORCA.git
cd ORCA
```

2. Installer les dépendances de l'application
```shell
npm install
```

3. Copier le fichier .env.example en .env
```shell
cp .env.example .env
```

4. Créer la base de données
```shell
npx drizzle-kit migrate
```

5. Ajouter des données pour tester l'application
```shell
npm run db:seed
```

6. Démarrez l'application
```shell
npm run prod
```

### Avec Docker

1. Cloner ce dépôt github

```shell
git clone https://github.com/lois-alirol/ORCA.git
cd ORCA
```

2.  Copier le fichier .env.example en .env
```
cp .env.example .env
```

2. Construire l'image docker et démarrer le conteneur
```shell
docker compose up --build -d
```

3. Ajouter des données pour tester l'application
```shell
docker compose exec app npm run db:seed
```

URL (par défaut) de l'application lancée: `https://localhost:3008/`

Une version publique est également disponible à cette adresse: `jsp.com/onverraplustardtrust`

## Comptes de test
Pour vous connecter en tant qu'administrateur avec les données fournies par défaut, utilisez ces identifiants:

| Adresse Email    | Mot de passe |
|------------------|--------------|
| johndoe@mail.com | 1234         |

## Correspondance avec le sujet

Pour chaque exigence (D1 à D4, F1 à F14, N1 à N4), la page, l'URL ou le fichier où on peut la vérifier.
Indiquez aussi quelles sont vos entités A et B, vos relations 1-N, votre relation N-N et ce que contient votre seed.