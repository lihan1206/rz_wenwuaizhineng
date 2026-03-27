FROM node:20-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm config set registry https://registry.npmmirror.com \
  && npm ci --omit=dev

COPY src ./src

EXPOSE 8000

CMD ["npm", "start"]
