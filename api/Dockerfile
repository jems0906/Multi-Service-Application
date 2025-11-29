# Multi-stage build for Node.js API
FROM node:20-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install --production=false
COPY . .

FROM node:20-alpine
WORKDIR /app
COPY --from=build /app /app
RUN npm prune --production
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s CMD curl -f http://localhost:3000/health || exit 1
CMD ["node", "index.js"]
