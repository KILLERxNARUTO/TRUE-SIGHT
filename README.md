## Meta Mentor Backend (Node.js, TypeScript, Prisma, PostgreSQL)

Production-ready backend for Meta Mentor with authentication, RBAC, bookings, payments, reviews, resources, notifications, analytics, and AI sentiment analysis.

### Tech Stack
- Node.js, TypeScript, Express
- PostgreSQL, Prisma ORM
- JWT (access + refresh), bcrypt
- Swagger/OpenAPI
- Docker & Docker Compose
- AWS S3 (signed URLs)
- Stripe payments
- Jest + Supertest

### Quick Start
1. Install dependencies:
```bash
npm install
```
2. Copy environment template and configure:
```bash
cp .env.example .env
```
3. Start Postgres (option A: Docker):
```bash
docker compose up -d db
```
4. Generate Prisma client and run migrations:
```bash
npm run prisma:generate
npm run prisma:migrate
```
5. Start the API (dev):
```bash
npm run dev
```
6. Open Swagger UI: http://localhost:3000/api/docs

### Scripts
- `npm run dev` – start in watch mode
- `npm run build` – compile TypeScript
- `npm start` – run compiled server
- `npm run prisma:migrate` – run migrations in dev
- `npm run prisma:deploy` – deploy migrations
- `npm run prisma:studio` – open Prisma Studio
- `npm test` – run tests

### Environment
See `.env.example` for all variables. Secrets must not be committed.

### Docker
To run the API and DB:
```bash
docker compose up --build
```

### Folder Structure
```
src/
  config/
  controllers/
  services/
  repositories/
  middlewares/
  routes/
  models/
  utils/
  tests/
```

### Security
- Hash passwords with bcrypt
- Store refresh tokens hashed and rotate on refresh
- Validate all inputs with Zod
- Centralized error handling
- Role-based authorization

### License
MIT