FROM node:20-alpine

WORKDIR /app

# Instala dependências do sistema
RUN apk add --no-cache curl

# Copia arquivos de dependências
COPY package*.json ./

# Instala dependências
RUN npm ci

# Copia código-fonte
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
