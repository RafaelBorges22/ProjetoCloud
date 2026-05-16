# 📦 Produto App — Node.js + PostgreSQL + Docker

Aplicação fullstack de **cadastro de produtos** com:

- **Backend**: Node.js + Express + pg (driver nativo PostgreSQL)
- **Banco de dados**: PostgreSQL 16 com UUID, triggers e índices
- **Infraestrutura**: Docker Compose com volumes nomeados e rede bridge isolada
- **Frontend**: HTML/CSS/JS puro (sem framework)
- **Extra**: PgAdmin 4 incluso para gerenciar o banco via browser

---

## 🗂️ Estrutura do projeto

```
produto-app/
├── docker-compose.yml          # Orquestração dos containers
├── .env                        # Variáveis de ambiente
├── pgadmin-servers.json        # Configuração automática do PgAdmin
│
├── backend/
│   ├── Dockerfile
│   ├── nodemon.json
│   ├── package.json
│   ├── migrations/
│   │   └── init.sql            # Schema + dados iniciais (auto-executado)
│   └── src/
│       ├── server.js           # Entrypoint com graceful shutdown
│       ├── app.js              # Express + middlewares
│       ├── config/
│       │   └── database.js     # Pool pg com retry automático
│       ├── models/
│       │   └── produto.js      # Queries SQL (listar, criar, atualizar...)
│       ├── controllers/
│       │   └── produtoController.js
│       ├── routes/
│       │   └── produtos.js     # Validação com express-validator
│       └── middleware/
│           └── errorHandler.js
│
└── frontend/
    └── index.html              # UI completa (sem dependências externas)
```

---

## 🚀 Como rodar

### Pré-requisitos

- [Docker](https://docs.docker.com/get-docker/) e Docker Compose instalados

### 1. Subir tudo com um comando

```bash
docker compose up -d --build
```

Aguarde a mensagem de healthcheck do PostgreSQL (≈ 15s na primeira execução).

### 2. Acessar

| Serviço | URL                                         | Credenciais                |
| -------- | ------------------------------------------- | -------------------------- |
| API REST | http://localhost:3000                       | —                         |
| Frontend | Abrir no navegador `frontend/index.html` | —                         |
| PgAdmin  | http://localhost:8080                       | admin@admin.com / admin123 |

---

## 🌐 Endpoints da API

### Produtos

| Método | Rota                         | Descrição                |
| ------- | ---------------------------- | -------------------------- |
| GET     | `/api/produtos`            | Lista paginada com filtros |
| GET     | `/api/produtos/:id`        | Busca produto por UUID     |
| POST    | `/api/produtos`            | Cria novo produto          |
| PATCH   | `/api/produtos/:id`        | Atualiza produto (parcial) |
| DELETE  | `/api/produtos/:id`        | Remove produto             |
| GET     | `/api/produtos/categorias` | Lista todas as categorias  |

### Query params de listagem

| Param           | Tipo    | Exemplo             |
| --------------- | ------- | ------------------- |
| `pagina`      | int     | `?pagina=2`       |
| `limite`      | int     | `?limite=20`      |
| `busca`       | string  | `?busca=notebook` |
| `categoriaId` | int     | `?categoriaId=1`  |
| `ativo`       | boolean | `?ativo=true`     |

### Exemplos com curl

```bash
# Listar
curl http://localhost:3000/api/produtos

# Criar
curl -X POST http://localhost:3000/api/produtos \
  -H "Content-Type: application/json" \
  -d '{"nome":"Produto Teste","preco":99.90,"estoque":10,"sku":"TEST-001","categoriaId":1}'

# Atualizar
curl -X PATCH http://localhost:3000/api/produtos/<UUID> \
  -H "Content-Type: application/json" \
  -d '{"preco":149.90,"estoque":50}'

# Remover
curl -X DELETE http://localhost:3000/api/produtos/<UUID>
```

---

## 🐳 Docker — Volumes e Redes

### Rede

```
produto-app-network  (bridge)
  ├── postgres       ← banco de dados
  ├── backend        ← API Node.js (acessa postgres via hostname)
  └── pgadmin        ← interface web do banco
```

### Volumes

```
produto-app-pgdata        → dados do PostgreSQL (persiste entre restarts)
produto-app-node-modules  → node_modules do backend (evita rebuild)
```

### Comandos úteis

```bash
# Ver logs do backend
docker compose logs -f backend

# Ver logs do postgres
docker compose logs -f postgres

# Acessar o banco via CLI
docker exec -it produto-app-postgres psql -U admin -d produtos_db

# Parar tudo
docker compose down

# Parar E apagar volumes (reset total)
docker compose down -v
```

---

## 🛠️ Desenvolvimento local (sem Docker)

```bash
cd backend
npm install
# Configure um .env com DB_HOST=localhost
npm run dev
```

---

## 📊 Schema do banco

```sql
categorias (id, nome, descricao, ativo, criado_em)
produtos   (id UUID, nome, descricao, preco, estoque, sku,
            categoria_id → categorias, ativo, criado_em, atualizado_em)
```

- Trigger automático atualiza `atualizado_em` em qualquer UPDATE
- Índice GIN para busca full-text em português no campo `nome`
- 5 categorias e 5 produtos de exemplo inseridos na inicialização
