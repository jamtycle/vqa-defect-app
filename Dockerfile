FROM oven/bun:latest

WORKDIR /app
COPY ./web /app

RUN bun install

ENTRYPOINT [ "bun", "dev", "--host", "--port", "80" ]