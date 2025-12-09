# Projeto SGHSS

Breve documentação do backend do Projeto SGHSS (Express + Sequelize + SQLite).

**Resumo:**
- **Stack:** Node.js, Express, Sequelize, SQLite (por padrão), JWT para autenticação.
- **Modelos principais:** `User`, `Paciente`, `Profissional`, `Consulta`, `Prescricao`, `AuditLog`.
- **Autenticação:** JWT; roles (`admin`, `profissional`, `paciente`) controlam acesso às rotas.
- **Criptografia:** senhas são armazenadas como `password_hash` (bcryptjs) e CPFs são criptografados (`cpf_encrypted`).

**Arquitetura / Lógica principal**
- A aplicação usa Sequelize com factories de modelos em `src/models/*.js` e inicializa todos em `src/models/index.js`.
- O banco padrão é SQLite (`database.sqlite` na raiz do projeto) para facilitar desenvolvimento. Há comentários para alternar para Postgres via `src/config/db.js`.
- Rotas estão em `src/routes/index.js`. A aplicação exporta o `app` em `src/app.js` e `src/server.js` faz o `sync()` do banco e inicia o servidor.

**Variáveis de ambiente importantes**
- `PORT` (opcional) - porta do servidor (padrão `3000`).
- `JWT_SECRET` - segredo para assinar tokens JWT (requerido para rotas protegidas).
- `JWT_EXPIRES_IN` (opcional) - tempo de expiração do token (ex.: `1d`).

**Instalação (clonar + executar)**
1. Clone o repositório:

```bash
git clone https://github.com/rfrancodev/projeto-sghss.git
cd projeto-sghss
```

2. Instale dependências:

```bash
npm install
```

3. Crie um arquivo `.env` (opcional) com as variáveis necessárias, por exemplo:

```env
PORT=3000
JWT_SECRET=minha_chave_secreta
JWT_EXPIRES_IN=1d
# Para produção, configure um banco Postgres se desejar
```

4. (Opcional) Rode migrations / seed (se houver scripts):

```bash
npm run migrate   # se você tiver migrations configuradas
npm run seed      # popula dados de exemplo
```

5. Inicie o servidor em modo dev ou produção:

```bash
npm run dev   # nodemon, para desenvolvimento
npm start     # inicia o servidor
```

6. Testes

```bash
npm test
```

**Rotas e Endpoints (resumo)**

Todas as rotas estão definidas em `src/routes/index.js` — abaixo um resumo e comportamento esperado.

- AUTH
  - `POST /auth/signup` — cria um usuário. Body: `{ name, email, password, role?, cpf? }`.
    - `role` padrão: `paciente`. Para criar profissionais use `role: 'profissional'` ou use rota protegida `/profissionais`.
  - `POST /auth/login` — realiza login. Body: `{ email, password }`. Retorna `token` JWT.

- PROFISSIONAIS
  - `POST /profissionais` — cria profissional (protegido, `admin` required). Body: `{ name, email, password, cpf? }`.
  - `GET /profissionais` — lista profissionais (protegido).
  - `GET /profissionais/:id` — busca profissional por id (protegido).
  - `PUT /profissionais/:id` — atualiza profissional (protegido, geralmente `admin`).
  - `DELETE /profissionais/:id` — remove profissional (protegido, `admin`).

- PACIENTES
  - `POST /pacientes` — cria paciente (público). Body: `{ name, email, password, cpf?, birth_date?, phone?, address? }`.
  - `GET /pacientes` — lista pacientes (protegido).
  - `GET /pacientes/:id` — busca paciente por id (protegido).
  - `PUT /pacientes/:id` — atualiza paciente (protegido).
  - `DELETE /pacientes/:id` — remove paciente (protegido, `admin`).

- CONSULTAS
  - `POST /consultas` — cria consulta (protegido).
  - `GET /consultas` — lista consultas (protegido).
  - `GET /consultas/:id` — busca consulta por id (protegido).
  - `DELETE /consultas/:id` — cancela consulta (protegido, `admin` ou `profissional`).

- PRESCRIÇÕES
  - `POST /prescricoes` — cria prescrição (protegido, `profissional` ou `admin`).
  - `GET /prescricoes/:id` — obtém prescrição por id (protegido).

Observações sobre proteção de rotas:
- O middleware de autenticação (`src/middlewares/authMiddleware.js`) aceita um array de roles opcionais: `authMiddleware(['admin'])` restringe apenas a `admin`; `authMiddleware()` permite qualquer usuário autenticado.

**Exemplos de uso (curl)**

- Signup (criar usuário):

```bash
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"João","email":"joao@example.com","password":"senha123","cpf":"12345678901"}'
```

- Login e uso do token:

```bash
# login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"joao@example.com","password":"senha123"}'

# copia o token retornado e usa nas requisições protegidas
curl -X GET http://localhost:3000/profissionais \
  -H "Authorization: Bearer <SEU_TOKEN_AQUI>"
```

**Desenvolvimento e contribuições**
  - Adicionar validação mais robusta com `Joi` ou `Yup`.
  - Adicionar CI (GitHub Actions) para rodar `npm test` em PRs.
  - Implementar migrations com Sequelize CLI e versionar schema.
  - Adicionar documentação OpenAPI / Swagger para facilitar uso das APIs.
  
**Especificação OpenAPI / Swagger**

Criei um arquivo `openapi.yaml` na raiz com uma especificação básica (OpenAPI 3.0) cobrindo os endpoints principais listados acima.

Como visualizar:

- Usando o Swagger Editor online: abra https://editor.swagger.io/ e cole o conteúdo de `openapi.yaml` ou arraste o arquivo para a interface.

- Usando Docker (Swagger UI):

```bash
docker run --rm -p 8080:8080 -e SWAGGER_JSON=/foo/openapi.yaml -v "${PWD}/openapi.yaml:/foo/openapi.yaml" swaggerapi/swagger-ui
# depois abra http://localhost:8080
```

- Ou abra o arquivo em `https://editor.swagger.io/` para inspeção rápida.

O arquivo `openapi.yaml` é uma especificação inicial e pode ser enriquecida com descrições, exemplos e respostas de erro conforme necessário.

**Onde ficar atento**
- Ao mover para produção, troque SQLite por Postgres e configure variáveis de ambiente seguras.
- Nunca comite `JWT_SECRET` ou `.env` com segredos no repositório.

----

Arquivo principal do projeto:

- `src/app.js` — configura o Express e exporta `app`.
- `src/server.js` — sincroniza o DB e inicia o servidor.
- `src/models/` — definem os modelos Sequelize.
- `src/controllers/` — lógica das rotas.
- `src/routes/index.js` — definição das rotas.
- `src/middlewares/` — middlewares (auth, error handling).


*** ***
