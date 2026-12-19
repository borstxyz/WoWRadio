# Build-stage
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json tsconfig.base.json ./
COPY shared ./shared
COPY backend ./backend
COPY frontend ./frontend

RUN npm install

RUN rm -f shared/tsconfig.tsbuildinfo backend/tsconfig.tsbuildinfo && npm run build

# Runtime-stage
FROM node:22-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001
ENV STATIC_DIR=/app/frontend/dist

COPY --from=build /app/package.json /app/package-lock.json /app/tsconfig.base.json ./
COPY --from=build /app/shared/package.json /app/shared/
COPY --from=build /app/backend/package.json /app/backend/
RUN npm install --workspace=backend --omit=dev

COPY --from=build /app/shared/dist /app/shared/dist
COPY --from=build /app/backend/dist /app/backend/dist
COPY --from=build /app/backend/data /app/backend/data
COPY --from=build /app/frontend/dist /app/frontend/dist

EXPOSE 3001
CMD ["node", "backend/dist/index.js"]
