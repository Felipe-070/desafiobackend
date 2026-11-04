# Course Management

Sistema de gerenciamento de cursos online (cursos > módulos > conteúdos) com usuários e relatórios SQL.

**Stack:** Node.js · TypeScript · Express · Knex (migrations/seeds) · PostgreSQL (Supabase) · React (Vite) · Swagger/OpenAPI · Postman · Docker

> Guia completo, passo a passo: **[PASSO_A_PASSO.md](PASSO_A_PASSO.md)**

## Rodar rápido

```bash
npm install
cp .env.example .env          # preencha DATABASE_URL
npm run migrate               # cria as tabelas
npm run seed                  # dados de exemplo
npm run dev                   # API em http://localhost:3000
# em outro terminal:
cd frontend && npm install && npm run dev    # front em http://localhost:5173
```

| O quê | URL |
|---|---|
| Front-end (dev) | http://localhost:5173 |
| API | http://localhost:3000/api |
| Swagger UI | http://localhost:3000/docs |
| OpenAPI JSON | http://localhost:3000/docs.json |
| Postman | importar `docs/postman_collection.json` |

## Docker (API + front + Postgres local)

```bash
docker compose up --build
docker compose exec api npm run seed
# http://localhost:3000
```

## Produção (um único servidor serve API + front)

```bash
npm run build:all    # build do React (copiado p/ ./public) + build da API
npm start
```

## Scripts

| Script | O que faz |
|---|---|
| `npm run dev` | API com reload |
| `npm run migrate` / `migrate:rollback` | aplica / desfaz migrations |
| `npm run seed` | recria dados de exemplo (apaga os existentes) |
| `npm run db:reset` | rollback + migrate + seed |
| `npm run build:all` | front + API para produção |
| `npm run postman` | regenera coleção Postman e `docs/openapi.json` |

## Modelo de dados

`docs/ERD.drawio` — tabelas `users`, `courses`, `modules`, `contents`, `content_views`.
`courses` e `modules` têm `user_id` (quem cadastrou). `content_views` registra quem assistiu cada conteúdo.

## Rotas

| Recurso | Rotas |
|---|---|
| Users | `GET/POST /api/users` · `GET/PUT/PATCH/DELETE /api/users/:id` |
| Courses | `/api/courses` · `/api/courses/:id` · `GET /api/courses/:id/modules` |
| Modules | `/api/modules` · `/api/modules/:id` · `GET /api/modules/:id/contents` |
| Contents | `/api/contents` · `/api/contents/:id` · `POST /api/contents/:id/views` · `GET /api/contents/:id/viewers` |
| Reports | `/api/reports/users-most-courses` · `course-most-contents` · `courses-summary` · `contents-with-course` · `content-viewers/:contentId` |

Queries SQL dos relatórios: `docs/queries.sql`.

## Decisões

- Nomes de tabelas, colunas e código em inglês (requisito do teste).
- "Quem assistiu a aula" → tabela `content_views` (N:N usuário × conteúdo, PK composta).
- SQL 02 devolve **todos** os cursos empatados no maior total (no seed há empate 15 × 15).
