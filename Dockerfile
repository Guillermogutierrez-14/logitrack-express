# syntax=docker/dockerfile:1

# ---------- Etapa 1: build de la aplicación Angular/Ionic ----------
FROM node:20-alpine AS build
WORKDIR /app

# Se copian antes los manifiestos para aprovechar la caché de capas de Docker:
# si package*.json no cambian, "npm ci" no se repite en builds posteriores.
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build -- --configuration production

# ---------- Etapa 2: servidor estático de producción (nginx) ----------
FROM nginx:1.27-alpine AS runtime

# Config propia con fallback de SPA (todas las rutas -> index.html)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Solo se copia el resultado compilado de la etapa anterior: la imagen final
# no contiene node_modules ni el código fuente TypeScript.
COPY --from=build /app/www /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
