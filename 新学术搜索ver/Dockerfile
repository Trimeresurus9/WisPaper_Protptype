FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
COPY src/components/ui/package.json ./src/components/ui/package.json
RUN npm ci
COPY . .
RUN npm run build
