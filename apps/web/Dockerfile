FROM node:22-alpine AS base
WORKDIR /app
COPY package.json tsconfig.base.json ./
COPY apps/web/package.json apps/web/package.json
COPY packages/domain/package.json packages/domain/package.json
RUN npm install
COPY . .
RUN npm run build -w @turf/web
CMD ["npm", "run", "start", "-w", "@turf/web"]

