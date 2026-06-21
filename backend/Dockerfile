FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY . .

CMD ["sh", "-c", "npx knex migrate:latest && node src/server.js"]
