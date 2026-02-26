# Identity Reconciliation (Bitespeed Backend Task)

Backend service that consolidates customer identities across purchases by linking contacts via shared **email** and/or **phoneNumber**. Implements the rules from **Bitespeed Backend Task: Identity Reconciliation**.

## API

- **POST** `/identify` (alias of `/api/identify`)
- **POST** `/api/identify`

### Request

```json
{
  "email": "mcfly@hillvalley.edu",
  "phoneNumber": "123456"
}
```

`email` and `phoneNumber` are optional, but **at least one must be provided**.

### Response

```json
{
  "contact": {
    "primaryContactId": 1,
    "emails": ["lorraine@hillvalley.edu", "mcfly@hillvalley.edu"],
    "phoneNumbers": ["123456"],
    "secondaryContactIds": [23]
  }
}
```

## Tech Stack

- **Node.js + TypeScript**
- **Express**
- **PostgreSQL**
- **Drizzle ORM** (schema in `shared/schema.ts`)

## Environment Variables

- **`DATABASE_URL`** (required): Postgres connection string  
  Example: `postgres://postgres:postgres@localhost:5432/identity_reconciliation`
- **`PORT`** (optional): defaults to `5000`

## Tests

The project includes automated tests for:

- **Storage logic**: identity reconciliation rules (primary/secondary, merging primaries, no-op cases)
- **API endpoints**: `/identify` and `/api/identify`, including validation

Tests run against an ephemeral PostgreSQL database using **Testcontainers**.

Run the test suite:

```bash
npm test
```

## Run with Docker (recommended)

Build + start app + Postgres:

```bash
docker compose up -d --build
```

Service will be available at:
- `http://localhost:5000/identify`
- `http://localhost:5000/api/identify`

Stop:

```bash
docker compose down
```

## Run locally (without Docker)

Prerequisites: Node.js, and a running Postgres database.

```bash
npm ci
```

Set `DATABASE_URL`, then create/update tables:

```bash
npm run db:push
```

Start the server (dev):

```bash
npm run dev
```

## Quick test

Using `curl`:

```bash
curl -s -X POST "http://localhost:5000/identify" \
  -H "Content-Type: application/json" \
  -d '{"email":"mcfly@hillvalley.edu","phoneNumber":"123456"}'
```

Using PowerShell:

```powershell
Invoke-RestMethod -Method Post `
  -Uri "http://localhost:5000/identify" `
  -ContentType "application/json" `
  -Body '{"email":"mcfly@hillvalley.edu","phoneNumber":"123456"}'
```

## Author

- **Name**: Gourab Choudhury
- **Email**: [c.gourab180@gmail.com](mailto:c.gourab180@gmail.com)
- **Phone**: +91-7085389817
- **GitHub**: [github.com/gourab9817](https://github.com/gourab9817)
- **Portfolio**: [gourabchoudhury.dev](https://gourabchoudhury.dev)

