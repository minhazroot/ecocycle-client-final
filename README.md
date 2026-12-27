# EcoCycle Client

Next.js App Router, React JavaScript, Tailwind CSS, reusable shadcn-compatible components, Motion, Recharts and Better Auth.

## Merge into your existing repository

Stop the dev server. Backup your existing code first. Copy the contents of this folder into the existing ecocycle-client folder and replace matching files. Preserve .git and .env.local. IMPORTANT: delete the old app/page.js from pushes 01–02; the final homepage is app/(public)/page.js. Both cannot coexist.

Run npm ci (Node.js 22+ recommended), then npm run dev. Visit http://localhost:3000.
The existing NEXT_PUBLIC_API_URL fallback works; add API_SERVER_URL=http://localhost:5000 to .env.local if needed.

The Next.js rewrite proxies the backend API, including Better Auth, under the same frontend origin. In deployment, set API_SERVER_URL to the public backend HTTPS URL before the build; set CLIENT_URL and BETTER_AUTH_URL on the backend to your frontend HTTPS URL.

Optional public contact settings: NEXT_PUBLIC_CONTACT_EMAIL, NEXT_PUBLIC_CONTACT_PHONE, NEXT_PUBLIC_FACEBOOK, NEXT_PUBLIC_LINKEDIN. Use your own valid organizational contacts, not invented contacts. Privacy and terms pages contain educational draft content to finalize before public operation.

## Routes

Public: /, /about, /services, /waste-categories, /login, /register, /privacy, /terms.
Customer: /dashboard, /dashboard/request-pickup, /dashboard/requests, /dashboard/requests/[id], /dashboard/payments, /dashboard/profile, /dashboard/notifications, /dashboard/assistant.
Operator: /operator/dashboard, /operator/requests, /operator/requests/[id], /operator/recycling, /operator/profile, /operator/notifications.
Admin: /admin/dashboard, /admin/categories, /admin/operators, /admin/areas, /admin/centers, /admin/requests, /admin/requests/[id], /admin/payments, /admin/profile, /admin/notifications.

The homepage and public services use active categories from the API. Dashboard data requires a signed-in user with the correct role. Charts derive from database aggregation.
Run npm run build to verify production compilation. Live functional tests need configured backend/database/API credentials.
