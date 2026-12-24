FROM oven/bun:1.4.2 AS bun

FROM node:24-slim

COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
EXPOSE 8080

CMD ["sh", "-c", "bun install --frozen-lockfile && exec bun run dev --host"]
