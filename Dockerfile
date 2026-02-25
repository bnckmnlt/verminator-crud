FROM node:alpine3.22
RUN apk --no-cache add curl
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY * .
CMD ["npm", "run", "dev:docker"]