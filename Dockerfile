FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install

COPY . .

# Default command: run tests
CMD ["npx", "hardhat", "test"]
