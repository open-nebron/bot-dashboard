FROM node:20-slim AS builder
WORKDIR /app
COPY package*.json ./
COPY vendor/ ./vendor/
RUN npm install
COPY . .
RUN npm run build

FROM node:20-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/vendor/ ./vendor/
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/next.config.mjs ./
EXPOSE 3001
CMD ["npm", "run", "start"]
