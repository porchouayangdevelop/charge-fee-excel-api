FROM node:18-alpine

WORKDIR /app

RUN apk add --no-cache gettext

RUN npm install -g pnpm@latest
ENV NODE_ENV=production


RUN mkdir -p /app/resources/uploads && \
    chown -R node:node /app/resources/uploads && \
    chmod -R 777 /app/resources/uploads

COPY package.json .
RUN pnpm install

COPY . .
EXPOSE 3000

CMD ["pnpm", "start"]