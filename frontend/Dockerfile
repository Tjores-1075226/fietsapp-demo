# Build stage
FROM node:18-alpine as build

WORKDIR /app

# Kopieer package files
COPY package*.json ./

# Installeer dependencies
RUN npm ci --only=production

# Kopieer source code
COPY . .

# Build de applicatie
RUN npm run build

# Production stage
FROM nginx:alpine

# Kopieer build output naar nginx
COPY --from=build /app/build /usr/share/nginx/html

# Kopieer nginx configuratie
COPY nginx.conf /etc/nginx/nginx.conf

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"] 