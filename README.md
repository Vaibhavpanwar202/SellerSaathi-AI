# SellerSaathi AI

SellerSaathi AI is a seller operations platform project designed to bring order management, customer records, product information, analytics, and communication workflows into one dashboard.

> **Project status:** Active development. The repository contains the Next.js application, API routes, Prisma schema and migrations, and Docker Compose setup. External services for live AI voice calls and WhatsApp messaging still require provider credentials and integration work; do not treat demo or queued workflows as live communications.

## Features

- Seller registration and login flows
- Seller dashboard and analytics views
- Order and customer management
- Product management
- Order import and report export routes
- AI calling workflow interface
- WhatsApp workflow interface
- Integration and account settings screens
- PostgreSQL data layer with Prisma
- Docker Compose configuration for the app and database

Feature availability and completeness may change as development continues.

## Technology stack

- **Frontend and application:** Next.js 15, React 19, TypeScript
- **Styling and UI:** Tailwind CSS, Lucide React
- **Backend:** Next.js Route Handlers
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication utilities:** jose, bcryptjs
- **Containerization:** Docker and Docker Compose

## Repository structure

```text
SellerSaathi-AI/
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .gitignore
└── sellersaathi-ai-phase1/
    ├── app/
    │   ├── api/              # Application API routes
    │   ├── dashboard/        # Seller dashboard pages
    │   └── ...               # Public pages and authentication UI
    ├── components/           # Shared UI components
    ├── lib/                  # Shared utilities
    ├── prisma/               # Prisma schema and migrations
    ├── package.json
    └── README.md
```

## Run with Docker

### Prerequisites

- Docker Desktop (or Docker Engine with the Compose plugin)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Vaibhavpanwar202/SellerSaathi-AI.git
cd SellerSaathi-AI
```

### 2. Create the root environment file

Create a file named `.env` in the repository root. Add your own strong, private values:

```dotenv
POSTGRES_PASSWORD=replace_with_a_strong_database_password
JWT_SECRET=replace_with_a_long_random_secret
```

Keep this file private. It is ignored by Git and must never be committed.

### 3. Start the application

```bash
docker compose up --build -d
```

The Compose configuration maps the application to **http://localhost:3002** and PostgreSQL to host port **5433**.

To inspect service status and logs:

```bash
docker compose ps
docker compose logs -f
```

To stop the services:

```bash
docker compose down
```

To stop the services and delete the database volume, use `docker compose down -v` only if you intentionally want to erase the local database data.

## Run the Next.js app directly

For application development without the Docker app container:

```bash
cd sellersaathi-ai-phase1
npm ci
npm run dev
```

The Next.js development server normally runs at **http://localhost:3000**. Configure the required database and authentication environment variables for your local setup before using database-backed routes.

## Environment and security

- Never commit `.env`, database passwords, JWT secrets, API keys, or provider credentials.
- Use strong, unique secrets outside local development.
- Configure production environment variables in your hosting provider's secret manager.
- Review authentication, authorization, tenant isolation, input validation, rate limiting, logging, and privacy controls before exposing the app publicly.
- Do not connect real customer data or enable live messaging/calling until the relevant provider integrations and consent requirements have been implemented and tested.

## Roadmap

- Complete and harden seller authentication and tenant isolation
- Finish order, customer, and product workflows
- Connect and test AI voice service providers
- Connect WhatsApp Business Platform
- Add courier and marketplace integrations
- Add subscription and payment workflows
- Production deployment, monitoring, backups, and security review

## Contributing

This is an actively developed project. For changes, create a branch, make focused commits, and open a pull request with a clear description and test notes.

## License

No open-source license has been specified yet. All rights remain with the repository owner unless a license is added.
