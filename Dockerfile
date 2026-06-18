FROM node:20-alpine
WORKDIR /app

# Install openssl for Prisma
RUN apk add --no-cache openssl

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy source
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build Next.js
RUN npm run build

EXPOSE 3000
ENV HOSTNAME="0.0.0.0"

# Run migrations, seed, sync, then start the app
CMD npx prisma migrate deploy && npx prisma db seed && npx tsx scripts/sync-exercises.ts && npm start
