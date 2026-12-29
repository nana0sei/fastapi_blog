@AGENTS.md

# Logs — frontend

Logs (formerly FastAPI Blog) is where people post reviews of books, movies, music, games and more. Next.js app for the FastAPI API in `../backend`. Read the bundled Next.js docs before using an API you're unsure of (see AGENTS.md above): this is Next 16.5 with `cacheComponents` on.

## The backend is a work in progress — and not yours to edit

The owner is building `../backend` by hand to learn FastAPI. **Never edit files in `../backend`**, even to fix an obvious bug. When the frontend needs a backend change, stop and tell the owner exactly what to change (file, function, why). Reading backend files is fine and expected.

The backend will keep changing (auth is coming next, then more features), so:

- **The backend is the source of truth.** Before building against an endpoint, read `../backend/main.py` and `../backend/schemas.py` and confirm the routes, payloads and response shapes. Don't trust the existing frontend code or these notes over the actual Python.
- **Keep entities in sync.** Each interface in `src/lib/entities/` mirrors a Pydantic schema (named in its doc comment). When a schema changes, update the interface first, then fix whatever `tsc` reports.
- **Note mismatches instead of working around them.** If an endpoint is missing, broken or shaped awkwardly, tell the owner what to change. Don't add client-side workarounds that hide the problem.

Known backend state (verify, it may have changed): JWT auth (`/token`, `/me`) protects writes via the `CurrentUser` dependency in `auth.py`: creating, replacing, patching and deleting posts, and patching and deleting users, need a token, and changing someone else's post or user returns 403; `PostCreate` has no `user_id` (the author comes from the token); posts have a full-replace `PUT /api/posts/{id}` (body is `PostCreate`) and a `PATCH /api/posts/{id}` (body is `PostUpdate`, not used by the frontend yet); `DELETE /api/posts/{id}` and `DELETE /api/users/{id}` (204); `PATCH /api/users/{id}` (body is `UserUpdate`, all fields optional; the frontend sends only changed fields; there's also a full-replace `PUT` with `UserCreate` the frontend doesn't use); user posts is `/api/users/{id}/posts`; profile pictures: `PATCH /api/users/{id}/picture` (multipart, field `file`, max 5MB, cropped to a 300×300 JPEG) and `DELETE /api/users/{id}/picture` (400 if there's none), both own-user only and returning `UserPrivate`; pictures are stored in S3, so `img_path` is an absolute S3 URL when `img_file` is set, and otherwise an unserved `/static/…/default.jpg` placeholder (`UserAvatar` shows a bundled default instead); public user responses (`UserPublic`) have no email, only `UserPrivate` does; there are no `/media` or `/static` mounts.

## Commands

```sh
npm run dev        # http://localhost:3000
npm run lint
npx tsc --noEmit
npm run build      # catches Suspense/prerender errors that dev doesn't
```

Backend for testing: `cd ../backend && uv run fastapi dev main.py` (port 8000). Don't write test data to the owner's `blog.db`. Test against a copy.

## Stack

TanStack Query (client-side fetching) · axios · react-hook-form + Zod · Tailwind v4 + shadcn/ui (radix, nova preset) · next-themes · sonner. The API URL comes from `NEXT_PUBLIC_API_URL` in `.env.local`.

## Structure

```
src/
├─ app/                 routes only: thin server components
├─ features/<name>/     posts, users, and future features (e.g. auth)
│  ├─ api.ts            typed axios calls, one function per endpoint
│  ├─ hooks.ts          query-key factory + useQuery/useMutation hooks
│  ├─ schemas.ts        Zod form schemas mirroring backend limits
│  ├─ utils.ts          feature-specific helpers (optional)
│  └─ components/
├─ components/ui/       shadcn-generated: add via `npx shadcn@latest add`, edit sparingly
├─ components/layout/   app shell, Container, PageHeader, EmptyState, ErrorState
└─ lib/
   ├─ entities/         hand-written interfaces, one file per entity (closely related ones share)
   ├─ api-client.ts     axios instance + interceptor normalising errors to ApiError
   ├─ query-client.ts   QueryClient defaults + `Register` typing errors as ApiError
   └─ utils.ts          cn, formatDate/parseApiDate, parseId
```

A new backend resource becomes a new `features/<name>/` folder plus an entity file. Features may import each other's hooks and keys (e.g. posts invalidates `userKeys`).

## Patterns

- **Layering:** component → feature hook → feature `api.ts` → `apiClient`. Components never import axios or call `api.ts` directly.
- **Types:** use `interface`s in `lib/entities`, not generated types. Don't add OpenAPI codegen.
- **Pages and Suspense (required by cacheComponents):** pages in `app/` are server components that wrap a client feature component in `<Suspense fallback={<…Skeleton />}>`. Read dynamic params with `params.then(({ id }) => …)` inside the boundary, validate with `parseId`, and call `notFound()` on bad input. Any client component that runs a query on first render must be inside a Suspense boundary, or `npm run build` fails.
- **Query states:** client components that fetch handle `isPending` (skeleton), `error` (ErrorState with `refetch`; `error.status === 404` → EmptyState), and empty data (EmptyState with an action), in that order.
- **Query keys:** each feature exports a key factory (`postKeys`, `userKeys`). Mutations `setQueryData` the new entity and invalidate the affected lists, then the component navigates and toasts.
- **Errors:** every rejected request is an `ApiError` `{ status, message, fieldErrors }`. `status: null` means the API couldn't be reached. Note that a backend 500 with no CORS headers also shows up this way.
- **Forms:** shadcn `Field` + RHF `Controller` + `zodResolver` (there's no shadcn `Form` component). Map `error.fieldErrors` (422) and known 400 `detail` strings onto fields with `form.setError`, and fall back to `toast.error`.
- **Dates:** the API's SQLite timestamps have no timezone. Always go through `parseApiDate`/`formatDate`.
- **Page titles:** for client-loaded data, render `<title>` inside the component (React hoists it). Static pages use `metadata`.
- **Navigation:** import `Link` from `react-transition-progress/next`, not `next/link`, so the top progress bar shows. For programmatic navigation, wrap `router.push` in `startTransition(() => { startProgress(); router.push(…) })` with `useProgress()`.
- **Naming:** kebab-case files, PascalCase components, named exports (except Next's default-export route files).

## Auth (iron-session + Next.js proxy)

FastAPI issues a JWT (`POST /api/users/token`, OAuth2 form, email in `username`) and reads it from `Authorization: Bearer`. The browser never holds the token:

- `lib/session.ts` (server-only): iron-session config. The sealed, httpOnly cookie stores `accessToken` + `expiresAt` (from the JWT's `exp`). Needs `SESSION_PASSWORD` (32+ chars) in `.env.local`.
- `app/api/auth/login` exchanges credentials for a token, saves the session and returns `UserPrivate`; `app/api/auth/logout` destroys it.
- `app/api/backend/[...path]` proxies to FastAPI `/api/*` and attaches the bearer token. A FastAPI 401 on a sent token destroys the session. If FastAPI is unreachable it returns 503 with `X-Backend-Unreachable: 1`, which `api-client.ts` maps back to `status: null`.
- `apiClient` uses `baseURL: "/api/backend"`; on any 401 it sets `authKeys.me()` to `null`. Profile pictures load straight from S3 (`img_path`), not through the proxy.
- `features/auth/`: `useCurrentUser` (`data` is `UserPrivate | null`), `useLogin`, `useLogout`, `LoginForm`, `UserMenu` (header).
- **Sign in / sign up open in a dialog** (`auth-dialog.tsx`, one instance in `providers.tsx`): use `<AuthButton mode>` or `useAuthDialog()`, not a link. Signing in there keeps you on the current page. `/login` and `/users/new` remain as pages for direct links and the password reset flow, using the same forms.

Writing requires a session: `PostForm` uses `useCurrentUser`, shows a sign-in prompt (opens the auth dialog) when signed out, and only lets authors edit their own posts. Edit/Delete on posts are hidden for non-owners. The backend enforces all of this (401/403); the UI checks only avoid doomed requests, and mutation `onError`s map 401 (session expired) and 403 to clear toasts.

Profiles are edited at `/profile/edit` (`ProfileEditor`): always the signed-in user, never an id in the URL. It holds `ProfilePictureEditor` (change/remove photo), the `UserForm` and account deletion. `/users/:id/edit` redirects there (`next.config.ts`).

## Design

Airy and card-led: white pages, Cabin for everything (`font-sans`, `font-heading`), full dark mode on blue-black surfaces.

- **Palette:** `#0582CA` (`brand`), `#00A6FB` (`primary`) and cream `#F7F4EA` (`accent`/`muted`: hovers, panels, empty states; not the light page background). Use shadcn components and semantic tokens rather than raw colours. The fixed `ocean`, `sky`, `cream` and `ink` colours don't change with the theme and are for covers.
- **Contrast:** white small text fails AA on both blues. `primary` buttons use ink labels, and blue text uses `text-brand-strong`, not `text-brand`.
- **Width:** the root layout sets none. Each page wraps its content in `<Container size>`: `narrow` (forms, default), `article` (a review), `wide` (grids).
- **Covers:** `PostCover` shows the first markdown image or a designed cover from the title. An image that opens a post becomes its hero (`splitLeadImage`). Swap in the API's cover image there once it exists.
- **Wording:** the UI says "review"; code, routes and the API say `post`.
- Likes are read-only for now: `LikeCount` shows `post.likes`. Don't add a like button until the API has an endpoint for it.
- Media types and ratings are planned. Don't show UI for them until the API returns them.
