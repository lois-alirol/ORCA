# version de node pour docker récupérée depuis l'image officielle de nodejs
FROM node:26-alpine
# cd /app (nom du conteneur)
WORKDIR /app

# copie les fichiers de dépendances dans dossier courant
COPY package.json .
COPY package-lock.json .

# installe les dépendances
RUN npm install

# copie les fichiers sources de l'app dans le conteneur
COPY . .

# démarre l'app
CMD ["npm", "run", "prod"]
