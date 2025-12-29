FROM node:18-bullseye-slim AS base
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm i -g pnpm
RUN pnpm install --frozen-lockfile
COPY . .
CMD ["pnpm", "start"]