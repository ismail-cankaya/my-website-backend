# The production images of the API. Built by deploy/release.sh.
#   (default)       the running API: compiled code and production packages only
#   --target tools  migrations and commands (admin:create, content:import…),
#                   which need the Prisma CLI, tsx and the source

FROM node:24-alpine AS tools
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Generating the client reads the schema, not the database: any address will do.
RUN DATABASE_URL=postgresql://build@localhost/build npm run build
RUN mkdir -p /data/media && chown node:node /data/media
USER node

FROM node:24-alpine AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=tools /app/package.json ./
COPY --from=tools /app/dist ./dist
# A new volume mounted here takes over this owner, so the API may write to it.
RUN mkdir -p /data/media && chown node:node /data/media
USER node
EXPOSE 4000
CMD ["node", "dist/server.js"]
