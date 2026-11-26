Eu tentei professor kkk


# Course Management

Sistema de gerenciamento de cursos online (cursos > módulos > conteúdos), com usuários, relatórios SQL e telas em React.

**Stack:** Node.js · TypeScript · Express · Knex (migrations e seeds) · PostgreSQL · React (Vite) · Swagger/OpenAPI · Postman

## Requisitos

- Node.js 20 ou superior
- Um banco PostgreSQL (local ou na nuvem, como o Supabase)

## Como rodar

**1. Instalar as dependências**

```bash
npm install
npm --prefix frontend install
```

**2. Configurar o banco**

Copie `.env.example` para `.env` e preencha a `DATABASE_URL` com a conexão do seu PostgreSQL:

```
DATABASE_URL=postgresql://usuario:senha@host:5432/banco
PORT=3000
```

Observação: a conexão usa SSL, exceto quando o host é `localhost`, `127.0.0.1` ou `db`.

**3. Criar as tabelas e popular o banco**

```bash
npm run migrate
npm run seed
```

**4. Iniciar a API e o front-end**

Em um terminal:

```bash
npm run dev
```

Em outro terminal:

```bash
cd frontend
npm run dev
```

| O quê | URL |
|---|---|
| Front-end | http://localhost:5173 |
| API | http://localhost:3000/api |
| Swagger UI | http://localhost:3000/docs |
| OpenAPI JSON | http://localhost:3000/docs.json |

## Postman

Importe o arquivo `docs/postman_collection.json` no Postman. A variável `baseUrl` já aponta para `http://localhost:3000`.

## Scripts

| Script | O que faz |
|---|---|
| `npm run dev` | Inicia a API com reload automático |
| `npm run migrate` | Aplica as migrations |
| `npm run migrate:rollback` | Desfaz todas as migrations |
| `npm run seed` | Recria os dados de exemplo (apaga os existentes) |
| `npm run db:reset` | Rollback + migrate + seed |
| `npm run build:all` | Gera o build do front e da API para produção |
| `npm start` | Inicia a versão compilada (API + front no mesmo servidor) |
| `npm run postman` | Regenera a coleção Postman e o `docs/openapi.json` |

## Modelo de dados

O DER está em `docs/ERD.drawio`. Tabelas: `users`, `courses`, `modules`, `contents` e `content_views`.

- `courses` e `modules` têm `user_id`, que identifica o usuário que cadastrou o registro.
- `content_views` registra quais usuários assistiram a cada conteúdo.

## Dados de exemplo (seed)

- 5 usuários e 5 cursos
- Curso 1: 5 módulos com 3 conteúdos cada
- Curso 2: 3 módulos com 5 conteúdos cada
- Curso 3: 2 módulos com 4 conteúdos cada
- Cursos 4 e 5: 1 módulo com 2 conteúdos cada
- Total: 12 módulos e 42 conteúdos

## Rotas da API

| Recurso | Rotas |
|---|---|
| Users | `GET/POST /api/users` · `GET/PUT/PATCH/DELETE /api/users/:id` |
| Courses | `/api/courses` · `/api/courses/:id` · `GET /api/courses/:id/modules` |
| Modules | `/api/modules` · `/api/modules/:id` · `GET /api/modules/:id/contents` |
| Contents | `/api/contents` · `/api/contents/:id` · `POST /api/contents/:id/views` · `GET /api/contents/:id/viewers` |

## Relatórios

As consultas SQL estão em `docs/queries.sql`. Também estão disponíveis como rotas e como telas na aba **Reports** do front-end.

| Relatório | Rota |
|---|---|
| SQL 01: usuários com mais cursos | `GET /api/reports/users-most-courses` |
| SQL 02: curso com mais conteúdos | `GET /api/reports/course-most-contents` |
| SQL 03: cursos com total de módulos e conteúdos | `GET /api/reports/courses-summary` |
| SQL 04: conteúdos com o nome do curso | `GET /api/reports/contents-with-course` |
| SQL 05: usuários que assistiram ao conteúdo ID=2 | `GET /api/reports/content-viewers/2` |

## Decisões

- Nomes de tabelas, colunas e código em inglês, conforme o requisito do teste.
- "Quem assistiu a aula" foi resolvido com a tabela `content_views`, uma relação N:N entre usuários e conteúdos, com chave primária composta `(user_id, content_id)`.
- O SQL 02 retorna todos os cursos empatados no maior total. No seed há empate entre os cursos 1 e 2 (15 conteúdos cada).
- Excluir um usuário que possui cursos ou módulos é bloqueado pela chave estrangeira.
