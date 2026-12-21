# V Associates frontend

The frontend is the public website and owner administration portal for V Associates Real Estate and Consultancy. It is a Next.js App Router application written in TypeScript and React.

## Requirements

- Node.js 20.9 or newer (required by the installed Next.js version).
- npm.
- The backend running at the URL configured in `NEXT_PUBLIC_API_URL` for live property data and admin actions.

## Setup

From this directory:

```bash
npm ci
```

Create `.env.local` in `frontend/` and set the backend base URL. Do not include `/api/v1` in the value.

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8080
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other available commands:

```bash
npm run build
npm run start
npm run lint
```

`npm run start` serves a production build, so run `npm run build` first.

## Application areas

### Public website

- `/` — marketing homepage with available backend listings.
- `/properties` — paginated property catalogue with search and filters.
- `/properties/[id]` — public property details.
- `/contact` — under construction.
- `/requirement` — under construction.

The catalogue uses the backend's public summary endpoint. The public detail endpoint returns listing information without owner contact details. Property enquiry submission is under construction and does not save or send a message.

### Owner portal

- `/admin/login` — email OTP login for the configured owner.
- `/admin/properties` — authenticated property inventory.
- `/admin/properties/new` — create a property draft and choose its type.
- `/admin/properties/[id]/edit` — edit property details and images.
- `/admin/properties/[id]` — under construction.
- Dashboard, enquiries, requirements, appointments, analytics, and settings routes — under construction until their backend modules are implemented.

Protected routes use the auth provider and protected-route components. Access tokens are kept in memory. The backend refresh token is held in an HttpOnly cookie; API requests obtain a CSRF token for state-changing calls and retry once after an expired access token.

## Project layout

```text
app/                     App Router route groups and layouts
components/public/       Public website sections and property UI
components/admin/        Owner portal navigation and property UI
components/property/     Property editor and property-type forms
components/shared/       Shared UI, including under-construction state
components/providers/    Authentication and route protection
lib/api.ts               Authenticated API request helper
lib/property-mapper.ts   Backend property summary to admin-card mapping
lib/public-property-mapper.ts
services/auth.ts         OTP, refresh, and logout requests
services/identity.ts     Current owner profile request
services/property.api.ts Property and image API requests
types/                   Frontend API and property types
```

## Backend integration

The API base URL comes from `NEXT_PUBLIC_API_URL`. Current live property flows use `/api/v1/properties`; authentication uses `/api/v1/auth`. The public catalogue is unauthenticated. Admin property operations require a valid owner session.

The backend currently has no implemented enquiry, requirement, appointment, analytics, or settings APIs. Those screens intentionally show an under-construction state rather than sample records.

## Notes

- Keep `.env.local` and credentials out of source control.
- Frontend layouts, forms, and property UI are under `components/`; route-specific page composition belongs under `app/`.
- Property type and API contracts are declared under `types/` and should match the backend DTOs.
