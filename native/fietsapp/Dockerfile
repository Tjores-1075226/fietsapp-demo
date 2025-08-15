FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN rm -rf node_modules package-lock.json

# Installeer dependencies
RUN npm install
RUN npx expo install @react-native-async-storage/async-storage@1.18.2
RUN npx expo install --fix

COPY . .

EXPOSE 8081

# Start met localhost voor Android emulator
CMD ["npx", "expo", "start", "--localhost"] 