# Étape 1 : construction du frontend
FROM node:22-alpine AS build
WORKDIR /app
# Copier les fichiers de dépendances
COPY package*.json ./
# Installer les dépendances
RUN npm ci
# Copier le code source
COPY . .
# Construire l'application React
RUN npm run build


# Étape 2 : serveur web Nginx
FROM nginx:alpine AS runtime
# Copier les fichiers générés par Vite
COPY --from=build /app/dist /usr/share/nginx/html
# Copier la configuration Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]