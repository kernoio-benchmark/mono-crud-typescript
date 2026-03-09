# mono-crud-typescript

A monorepo containing three TypeScript CRUD services sharing a single Postgres instance.

## Services

| Service | Port | Framework  | Database   |
|---------|------|------------|------------|
| express | 9110 | Express    | express_db |
| nestjs  | 9111 | NestJS     | nestjs_db  |
| feather | 9112 | FeathersJS | feather_db |

## Usage

```bash
docker compose up --build
```

### Health checks

```bash
curl http://localhost:9110/health  # express
curl http://localhost:9111/health  # nestjs
curl http://localhost:9112/health  # feather
```

## Structure

```
mono-crud-typescript/
├── docker-compose.yml
├── init-db.sh
├── express/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   └── src/
├── nestjs/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
└── feather/
    ├── Dockerfile
    ├── package.json
    ├── tsconfig.json
    └── src/
```
