# SellerSaathi AI — Phase 1

Responsive marketing website and frontend entry points built with Next.js 15, React 19 and Tailwind CSS.

## Requirements
- Node.js 20.9 or newer
- npm 10+ recommended
- VS Code (recommended)

## Run locally
1. Extract the ZIP.
2. Open the `sellersaathi-ai-phase1` folder in VS Code.
3. Open a terminal in that folder.
4. Install packages:

   ```bash
   npm install
   ```

5. Create your local environment file:

   **Windows PowerShell**
   ```powershell
   Copy-Item .env.example .env.local
   ```

   **macOS/Linux**
   ```bash
   cp .env.example .env.local
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open http://localhost:3000

## Available routes
- `/` — Home
- `/features` — Features
- `/pricing` — Pricing
- `/about` — About
- `/contact` — Contact form demo
- `/faq` — FAQ
- `/login` — Login UI demo
- `/register` — Registration UI demo

## Important Phase 1 scope
This milestone is a frontend-only website. Login, registration and contact form interactions are client-side demonstrations; they do not create accounts, send email or store personal data. Pricing values are indicative placeholders. No AI calls, WhatsApp messages, courier updates or payments are executed yet.

## Production build check
```bash
npm run build
npm start
```

## Next phases
- Phase 2: Express API, PostgreSQL, Prisma, secure authentication, tenant isolation and RBAC.
- Phase 3: Seller dashboard and order management.
- Phase 4: Voice calling integrations and call workflows.
- Phase 5: WhatsApp Business Platform.
- Phase 6: Courier tracking integrations.
- Phase 7: Razorpay subscriptions, wallet and admin portal.
- Phase 8: Docker, AWS deployment, CI/CD, monitoring and security hardening.

## AWS deployment direction
The intended production architecture is:
- Frontend: AWS Amplify Hosting or containerized Next.js on ECS Fargate
- API: ECS Fargate behind an Application Load Balancer
- Database: Amazon RDS for PostgreSQL
- Queue/cache: Amazon ElastiCache for Redis
- File storage: Amazon S3
- Secrets: AWS Secrets Manager
- DNS/TLS: Route 53 + ACM
- Logs/metrics: CloudWatch

Do not deploy this frontend as a production SaaS until authentication, backend validation, privacy policy, terms, consent and security controls are implemented.
