FROM node:20-alpine AS builder

WORKDIR /app

# Salin konfigurasi package
COPY package*.json ./

# Install semua dependensi (termasuk devDependencies untuk build)
RUN npm install

# Salin seluruh source code
COPY . .

# Build frontend (Vite -> dist/public) dan backend (Express -> dist/index.js)
RUN npm run build


FROM node:20-alpine AS runner

WORKDIR /app

# Set environment ke Production
ENV NODE_ENV=production
ENV PORT=3000

# Salin konfigurasi package
COPY package*.json ./

# Install hanya production dependensi agar image lebih ringan
RUN npm install --omit=dev

# Salin hasil build dari tahap builder sebelumnya
COPY --from=builder /app/dist ./dist

# Ekspos port yang digunakan Express (Default 3000)
EXPOSE 3000

# Jalankan server production
CMD ["npm", "run", "start"]
