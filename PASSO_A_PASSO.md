# PASSO A PASSO COMPLETO — Gerenciamento de Cursos

Tudo já está programado e testado (API, banco, relatórios, React, Swagger, Postman, Docker).
**O que sobra para você é executar, conferir, versionar no Git e (opcional) publicar.**
Siga na ordem. Cada passo diz o que digitar e o que você deve ver.

> Windows: use o **PowerShell** ou o terminal do **VS Code**. Os comandos são iguais em Mac/Linux.
> Para o Docker no Windows, o enunciado pede **WSL2 + Ubuntu** (veja o Passo 10).

---

## PASSO 1 — Instalar as ferramentas (uma vez só)

| Ferramenta | Para quê | Como conferir |
|---|---|---|
| **Node.js 20 ou 22 (LTS)** — https://nodejs.org | rodar o projeto | `node -v` |
| **Git** — https://git-scm.com | versionar | `git --version` |
| **VS Code** — https://code.visualstudio.com | editor | — |
| **Docker Desktop** (opcional) — https://docker.com | Passo 10 | `docker --version` |
| Conta **GitHub** — https://github.com | entregar o código | — |

Abra um terminal e confirme `node -v` (deve mostrar v20 ou maior) e `git --version`.

---

## PASSO 2 — Abrir o projeto

1. Extraia o zip `gerenciamento-cursos.zip` numa pasta simples (ex.: `C:\projetos\gerenciamento-cursos`).
2. Abra a pasta no VS Code (`File → Open Folder`).
3. Abra o terminal do VS Code (`Ctrl + '`). Todos os comandos abaixo são nele, na pasta do projeto.

Estrutura:

```
gerenciamento-cursos/
├─ src/                   ← API (TypeScript + Express)
│  ├─ database/migrations ← criação das tabelas (Knex)
│  ├─ database/seeds      ← dados de exemplo
│  ├─ routes/             ← users, courses, modules, contents, reports
│  └─ docs/openapi.ts     ← documentação Swagger
├─ frontend/              ← telas em React
├─ docs/                  ← DER, queries.sql, Postman, openapi.json
├─ Dockerfile, docker-compose.yml, Procfile
└─ README.md, PASSO_A_PASSO.md
```

---

## PASSO 3 — Configurar o banco (Supabase)

### 3.1 Trocar a senha (importante)
A senha do seu banco apareceu em arquivo compartilhado. Troque:
1. https://supabase.com/dashboard → seu projeto.
2. **Project Settings → Database → Reset database password** → defina uma nova (**anote**; evite `@ : / ? # [ ]`).

### 3.2 Pegar a string de conexão
1. No projeto, clique em **Connect** (topo da tela).
2. Escolha **Session pooler** (recomendado — funciona em redes sem IPv6, no Docker e no deploy) ou **Direct connection**.
3. Copie a URL. Ela tem o formato:
   `postgresql://postgres.xxxxxxxx:[YOUR-PASSWORD]@aws-0-regiao.pooler.supabase.com:5432/postgres`
4. Troque `[YOUR-PASSWORD]` pela sua senha **sem os colchetes**.

### 3.3 Criar o arquivo `.env`
1. Na raiz do projeto, copie `.env.example` para `.env`:
   - PowerShell: `Copy-Item .env.example .env`
   - Mac/Linux/Git Bash: `cp .env.example .env`
2. Abra o `.env` e cole sua URL:

```
DATABASE_URL=postgresql://postgres.xxxxxxxx:SUA_SENHA@aws-0-regiao.pooler.supabase.com:5432/postgres
PORT=3000
NODE_ENV=development
```

> O `.env` **nunca** vai para o Git (já está no `.gitignore`).

---

## PASSO 4 — Instalar dependências

```bash
npm install
npm --prefix frontend install
```
Se existir uma pasta `node_modules` antiga vinda do zip anterior, apague-a antes (`rmdir /s /q node_modules` no cmd, ou `rm -rf node_modules`).

---

## PASSO 5 — Criar as tabelas (migrations)

```bash
npm run migrate
```
Esperado: `Batch 1 run: 5 migrations`.

Conferir: Supabase → **Table Editor** → devem existir `users`, `courses`, `modules`, `contents`, `content_views` (+ `knex_migrations`, de controle).

O que cada migration faz (`src/database/migrations`):

| Arquivo | Tabela | Pontos importantes |
|---|---|---|
| 01 | `users` | `email` UNIQUE, `status` (active/inactive) |
| 02 | `courses` | `unique_code` UNIQUE, FK `user_id` |
| 03 | `modules` | FK `course_id` (cascata) e `user_id` |
| 04 | `contents` | FK `module_id` (cascata) |
| 05 | `content_views` | quem assistiu o quê (PK composta user+content) — resposta ao exercício da aula ID=2 |

Para desfazer tudo: `npm run migrate:rollback`.

---

## PASSO 6 — Popular o banco (seeds)

```bash
npm run seed
```
Cria: **5 usuários, 5 cursos, 12 módulos, 42 conteúdos, 7 visualizações**, sendo:
- Curso 1 → 5 módulos × 3 conteúdos
- Curso 2 → 3 módulos × 5 conteúdos
- Curso 3 → 2 módulos × 4 conteúdos
- Cursos 4 e 5 → 1 módulo × 2 conteúdos (só para completar 5 registros na tabela de cursos)

Pode rodar de novo quando quiser: ele apaga e recria tudo.

---

## PASSO 7 — Rodar o sistema

Abra **dois terminais** no VS Code (ícone `+`):

**Terminal 1 — API**
```bash
npm run dev
```
Esperado: `API running on http://localhost:3000  (docs: /docs)`

**Terminal 2 — Front-end**
```bash
cd frontend
npm run dev
```
Abra **http://localhost:5173** no navegador.

Se a API disser `Could not start: ...` → o problema é a `DATABASE_URL` (veja “Problemas comuns”).

---

## PASSO 8 — Testar tudo (faça isso antes de entregar)

### 8.1 Telas (http://localhost:5173)
1. **Users** → crie um usuário. Tente repetir o e-mail → deve aparecer erro “Duplicate value”.
2. **Courses** → crie um curso escolhendo “Created by”. Edite e exclua.
3. **Modules** → crie um módulo ligado a um curso.
4. **Contents** → crie um conteúdo ligado a um módulo. Clique em **Viewers** no conteúdo de **ID 2**: aparecem os usuários que assistiram; use “Mark as watched by…” para adicionar mais.
5. Tente excluir o usuário Ana → deve **bloquear** (ela é dona de cursos). Isso é a FK protegendo os dados.
6. **Reports** → abas **SQL 01 a SQL 05** (a 05 aceita o ID do conteúdo; padrão 2).

### 8.2 Swagger — http://localhost:3000/docs
Clique em uma rota → **Try it out** → **Execute**. É a documentação OpenAPI interativa.

### 8.3 Postman
1. Postman → **Import** → arquivo `docs/postman_collection.json`.
2. A variável `baseUrl` já aponta para `http://localhost:3000`.
3. Execute as requisições das pastas (Users, Courses, Modules, Contents, Reports).

### 8.4 As queries no próprio banco
Supabase → **SQL Editor** → cole o conteúdo de `docs/queries.sql` (uma por vez) e rode. Tire prints para mostrar ao professor.

---

## PASSO 9 — Exportar o DER

1. Abra https://app.diagrams.net → **File → Open from → Device** → `docs/ERD.drawio`.
2. Confira o diagrama (5 tabelas; `user_id` em courses e modules; `content_views` ligando users e contents).
3. **File → Export as → PNG** (ou PDF) e guarde na pasta `docs/` (ex.: `docs/ERD.png`).

---

## PASSO 10 — Docker (opcional, mas pontua)

**Windows:** instale o Docker Desktop e deixe marcado “Use WSL 2”. Para WSL2: PowerShell como administrador → `wsl --install` → reinicie → abra “Ubuntu”. Rode o projeto de dentro do Ubuntu (ou deixe o Docker Desktop com a integração WSL ativa).

Com o Docker aberto, na raiz do projeto:
```bash
docker compose up --build
```
Isso sobe um **PostgreSQL local** + a **API + front**. Quando aparecer “API running…”, em outro terminal:
```bash
docker compose exec api npm run seed
```
Acesse **http://localhost:3000** (front), **http://localhost:3000/docs** (Swagger).
Para parar: `Ctrl+C` e `docker compose down` (use `docker compose down -v` para apagar o banco local).

> Esse modo não usa o Supabase — usa o Postgres do container. Se a porta 5432 estiver ocupada, troque `"5432:5432"` por `"5433:5432"` no `docker-compose.yml`.

---

## PASSO 11 — Subir no GitHub (obrigatório)

1. No GitHub: **New repository** → nome `gerenciamento-cursos` → **sem** README/.gitignore → Create.
2. No terminal do projeto:

```bash
git init
git add .
git status
```
**Confira a lista do `git status`**: **não pode** aparecer `.env`, `node_modules`, `dist`, `public`. Se aparecer `.env`, pare e rode `git rm --cached .env`.

```bash
git commit -m "feat: course management API and React frontend"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/gerenciamento-cursos.git
git push -u origin main
```
- Se pedir login: o GitHub não aceita senha — use o navegador (Git Credential Manager) ou um **Personal Access Token** (GitHub → Settings → Developer settings → Tokens).
- **Grupo:** em *Settings → Collaborators* adicione seus colegas; cada um clona com `git clone` e faz commits próprios.
- Se a `.env` com senha já tiver ido num push antigo: troque a senha do banco (Passo 3.1).

---

## PASSO 12 — Deploy (opcional)

O app em produção é **um único servidor**: o Express entrega o React e a API juntos. O comando de build é `npm run build:all`.

### Opção A — Heroku (o enunciado cita; é pago, sem plano gratuito)
Já existem no projeto o `Procfile` e o script `heroku-postbuild`.
```bash
# instale o Heroku CLI: https://devcenter.heroku.com/articles/heroku-cli
heroku login
heroku create nome-unico-do-app
heroku config:set DATABASE_URL="sua_url_do_supabase_session_pooler" NODE_ENV=production
git push heroku main
heroku run npm run seed        # opcional: dados de exemplo
heroku open
```

### Opção B — Render (mais simples)
1. https://render.com → **New → Web Service** → conecte o repositório do GitHub.
2. Preencha:
   - **Build Command:** `npm install --include=dev && npm run build:all`
   - **Start Command:** `npm run migrate && npm start`
3. **Environment**: `DATABASE_URL` = sua URL (Session pooler), `NODE_ENV` = `production`.
4. Deploy. Depois acesse `https://SEU-APP.onrender.com` e `/docs`.
5. (Opcional) para popular com dados: aba **Shell** do serviço → `npm run seed`.

Coloque a URL pública no README (seção do topo).

---

## PASSO 13 — Checklist de entrega

- [ ] `npm run migrate` + `npm run seed` rodam sem erro
- [ ] Front abre e os CRUDs de Users, Courses, Modules e Contents funcionam
- [ ] Relatórios SQL 01–05 mostram dados
- [ ] Swagger abre em `/docs`
- [ ] Coleção Postman importa e funciona
- [ ] DER exportado (PNG/PDF) em `docs/`
- [ ] `docker compose up --build` funciona (se for entregar Docker)
- [ ] Repositório no GitHub **sem** `.env` e `node_modules`
- [ ] README com instruções (já pronto) + link do deploy (se fizer)
- [ ] Senha do banco trocada

### Como mapear para o enunciado (use na apresentação)

| Requisito | Onde está |
|---|---|
| NodeJS | `src/` (Express + TypeScript) |
| ReactJS, HTML, CSS, JS | `frontend/` |
| PostgreSQL | Supabase (e container no Docker) |
| Migrations / Seeders | `src/database/migrations`, `src/database/seeds` (Knex) |
| DER | `docs/ERD.drawio` |
| Relatórios SQL 01–04 + aula ID=2 | `docs/queries.sql`, rotas `/api/reports/*`, tela Reports |
| CRUD de cursos, módulos, conteúdos, usuários | telas + rotas `/api/...` |
| Docker | `Dockerfile`, `docker-compose.yml` |
| Swagger/OpenAPI | `/docs`, `docs/openapi.json` |
| Postman | `docs/postman_collection.json` |
| Git | seu repositório |
| Deploy | Passo 12 |

### Perguntas que o professor pode fazer
- **Por que a tabela `content_views`?** Um usuário assiste vários conteúdos e um conteúdo é assistido por vários usuários (N:N). Precisa de tabela intermediária; a PK composta (user_id, content_id) impede registro duplicado.
- **Por que o SQL 02 retorna 2 cursos?** Curso 1 (5×3) e curso 2 (3×5) empatam em 15; a query traz todos que têm o máximo.
- **Por que o SQL 03 usa `COUNT(DISTINCT m.id)`?** O JOIN com conteúdos repete o módulo para cada conteúdo; o DISTINCT evita contar módulos em dobro.
- **O que é migration?** Versionamento do esquema do banco em código; `migrate` aplica, `rollback` desfaz.
- **Por que o delete de usuário falha?** FK `RESTRICT` em `courses.user_id`/`modules.user_id`: não se apaga quem tem registros.

---

## Problemas comuns

| Sintoma | Causa / solução |
|---|---|
| `ENETUNREACH`, `ETIMEDOUT`, `getaddrinfo` | Host direto do Supabase usa IPv6. Use a string **Session pooler** (Passo 3.2). |
| `password authentication failed` | Senha errada, com colchetes, ou com caractere especial. Redefina e use só letras/números. |
| `Could not start: ...` ao rodar a API | `DATABASE_URL` vazia/errada ou `.env` na pasta errada (precisa estar na raiz). |
| `relation "users" does not exist` | Esqueceu `npm run migrate`. |
| `knex: Permission denied` | `node_modules` antigo do zip. Apague a pasta e rode `npm install`. |
| Front abre mas listas vazias/erro | A API (Terminal 1) não está rodando na porta 3000. |
| `Port 3000 already in use` | Altere `PORT` no `.env` e o proxy em `frontend/vite.config.ts`. |
| Docker: `port is already allocated` | Mude a porta no `docker-compose.yml` (Passo 10). |
| Seed: `TRUNCATE ... permission denied` | Use o usuário `postgres` da string do Supabase. |
| Migration travou no meio | `npm run migrate:rollback`, depois `npm run migrate`. |
