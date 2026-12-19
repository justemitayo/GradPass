# GradPass — Frontend Specification Document

## 1. Project Overview

- **Project Name & Purpose**: **GradPass** is a unified student software portal that places university-licensed coursework applications (AutoCAD, MATLAB, ArcGIS Pro, SOLIDWORKS, SPSS, Ansys) and curated open-source equivalents (QGIS, FreeCAD, GNU Octave, RStudio, Blender, KiCad) behind a single verified school login. Students can discover software, select access editions, queue/reserve session blocks or lab seats, launch tools directly in the browser with autosaved course folders, verify their school identity, and request missing tools. Departments get seat utilization and group participation analytics.
- **Technologies & Frameworks**:
  - **Framework**: TanStack Start (SSR + full-stack routing on Vite 8 + Nitro)
  - **UI Library**: React 19 + TypeScript 5.8 (strict mode)
  - **Routing**: TanStack Router 1 (file-based typed routing, URL search param validation via Zod)
  - **Server State**: TanStack React Query 5 (caching, optimistic updates, loading/error states)
  - **Client State**: Zustand 5 with SSR-safe `localStorage` persistence
  - **Styling**: Tailwind CSS v4 (`@theme inline` design tokens in OKLCH) + `tw-animate-css`
  - **Primitives & Icons**: Radix UI / shadcn/ui, Lucide React
  - **Forms & Validation**: React Hook Form + Zod (`@hookform/resolvers`)
  - **Notifications & OTP**: Sonner (`toast`), `input-otp`
  - **Testing**: Vitest + Testing Library
- **Frontend Architecture**: File-based routes under `src/routes/`. Authenticated/portal pages share a pathless layout (`src/routes/_portal.tsx`) with a sticky glass header, `SearchModal`, workspace queue badge, mobile bottom tab bar, and shared `Footer`. Full-screen tool sessions sit outside `_portal` at `src/routes/launch.$toolId.tsx` so they occupy `100dvh`. Public auth routes (`/login`, `/register`, `/verify-email`) use the glass card shell over `Backdrop`.
- **Overall Design Direction**: **Liquid Glass** — soft animated pastel gradient orbs behind translucent frosted panels (`glass`, `glass-strong`, `glass-chip`, `glass-sheen`), pill navigation, crisp `Bricolage Grotesque` display typography paired with `Figtree` body text, and cobalt-to-sky primary glow accents.

---

## 2. Pages and Routes

| Route             | Layout      | Page             | Description                                                                                                                                                                                                                                                                                                                                        |
| ----------------- | ----------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`               | Public      | Home             | Landing page with tool discovery showcase, quick school-email sign-in card, problem/solution grid, department preview, and shared footer.                                                                                                                                                                                                          |
| `/login`          | Public      | Login            | Dedicated password sign-in form with Zod validation, show/hide password toggle, error alerts, and `redirect` query support.                                                                                                                                                                                                                        |
| `/register`       | Public      | Register         | Student onboarding form (full name, school email, department, level, password + confirm) that creates an unverified session and redirects to `/verify-email`.                                                                                                                                                                                      |
| `/verify-email`   | Public      | Verify Email     | 6-digit OTP verification using `input-otp`, resend cooldown timer, preview code helper (`246810`), and verified confirmation state.                                                                                                                                                                                                                |
| `/library`        | `_portal`   | Software Library | Tool catalog with React Query fetching, skeleton loading, debounced/URL-synced search (`q`), license segmented filter (`license`), category chips (`cat`), `⌘K` modal trigger, recent projects strip, and `ToolCard` grid.                                                                                                                         |
| `/tools/$toolId`  | `_portal`   | Tool Details     | SSR-loaded software detail page with **access edition / variant selector** (`Cloud browser session`, `Local EDU license key`, `Group lab block`), hour & seat steppers, **Add to session queue**, **Launch in browser**, guides list, live seat progress bar, course mapping, related tools, and JSON-LD `SoftwareApplication` + `BreadcrumbList`. |
| `/workspace`      | `_portal`   | Session Queue    | Queue and reservation checkout page (GradPass equivalent of a cart). Lists `WorkspaceItemCard` items with `-` / `+` hour and seat steppers, remove/clear actions, summary totals, course folder selector, assignment note, submit mutation, confirmation view, and empty state.                                                                    |
| `/projects`       | `_portal`   | Project Folders  | Course-grouped project folders with React Query fetching, `ProjectSectionSkeleton` loading, cloud-save status, file count, group badge, and direct launch links.                                                                                                                                                                                   |
| `/requests`       | `_portal`   | Tool Requests    | Student demand board and submission form backed by `useCreateRequestMutation` and optimistic `useToggleRequestVoteMutation`.                                                                                                                                                                                                                       |
| `/identity`       | `_portal`   | My GradPass ID   | Account overview with verified student pass card, email copy button, sign-out action, connected academic portal toggles (`useTogglePortalMutation`), and **Reservation History** (order history equivalent).                                                                                                                                       |
| `/admin`          | `_portal`   | Department Admin | Department dashboard with KPI stat cards (`StatCardSkeleton`), real-time seat utilization bars, group participation chart, ranked requests, and filterable recent sessions table.                                                                                                                                                                  |
| `/launch/$toolId` | Full-screen | Tool Session     | Distraction-free `100dvh` browser workspace with back link, edition badge, project folder switcher, drawing tool rail, preview canvas, autosave indicator, collapsible step-by-step guides accordion, and end-session toast.                                                                                                                       |

---

## 3. Component Specifications

All reusable GradPass components live in `src/components/gradpass/`, built on primitives in `src/components/ui/`.

- **Navbar (`src/routes/_portal.tsx`)**:
  - **Purpose**: Persistent top glass bar (desktop) + bottom tab bar (mobile `< lg`) across all signed-in screens.
  - **Behaviour**: Highlights active route via `data-[status=active]`, opens global `SearchModal` (`⌘K`/`Ctrl+K`), shows live queue badge count from `useWorkspaceStore`, exposes account dropdown (`Session queue`, `My GradPass ID`, `Sign out`).
  - **Dependencies**: `Logo`, `LogoMark`, `Button`, `DropdownMenu`, `SearchModal`, `useAuthStore`, `useUiStore`, `useWorkspaceStore`.
- **Footer (`src/components/gradpass/footer.tsx`)**:
  - **Purpose**: Shared glass footer linking to core portal routes and sign-in.
  - **Styling**: `glass rounded-[2rem]`, responsive stack-to-row layout with extra bottom padding on mobile to clear the fixed tab bar.
- **ToolCard (`src/components/gradpass/tool-card.tsx`)**:
  - **Purpose**: Primary catalog card (GradPass equivalent of `ProductCard`).
  - **Props**: `{ tool: Tool; className?: string }`.
  - **Behaviour**: Links to `/tools/$toolId`, displays seat availability, lets students quick-queue (`+` button -> `useWorkspaceStore.addItem` + toast) or launch directly (`/launch/$toolId`).
  - **States**: Default, hover lift (`hover:-translate-y-1`), licensed vs. open badge styling.
- **ToolCardSkeleton (`src/components/gradpass/tool-card-skeleton.tsx`)**:
  - **Purpose**: Layout-matched loading placeholders (`ToolCardSkeleton`, `StatCardSkeleton`, `ProjectSectionSkeleton`).
  - **Styling**: Glass surface wrapper with `Skeleton` pulse primitives matching exact card dimensions to prevent CLS.
- **SearchModal (`src/components/gradpass/search-modal.tsx`)**:
  - **Purpose**: Global quick-finder (`⌘K` / `Ctrl+K`) across software tools, project folders, and courses.
  - **State**: Controlled by `useUiStore` (`searchOpen`). Resets query when closed.
  - **Behaviour**: Instant client filtering, direct tool detail navigation, one-click launch, Escape to close.
  - **Dependencies**: `Dialog`, `Input`, `ToolIcon`, `LicenseBadge`, `useUiStore`.
- **WorkspaceItemCard (`src/components/gradpass/workspace-item-card.tsx`)**:
  - **Purpose**: Line-item card inside `/workspace` queue (GradPass equivalent of `CartCard`).
  - **Props**: `{ item: WorkspaceItem; tool: Tool; onUpdateHours; onUpdateSeats; onRemove; className?: string }`.
  - **Behaviour**: Shows chosen access edition, course folder, clamped `-` / `+` steppers for hours (`1–12`) and seats (`1–variant.maxSeats`), quick launch link, and remove button.
- **Buttons (`src/components/ui/button.tsx`)**:
  - CVA variants: `default`, `destructive`, `outline`, `secondary`, `ghost`, `link`, plus GradPass-specific `glow` (primary cobalt gradient + glow shadow) and `glass` (`glass-chip` frosted pill). Sizes include `pill` and `icon-*`.
- **Dialogs, Dropdowns & Selects (`src/components/ui/`)**:
  - Accessible Radix UI wrappers styled with semantic tokens (`--popover`, `--accent`, `--ring`, `--border`).
- **Loading States**:
  - `Skeleton` placeholders for cards/stats/lists, inline `Loader2 animate-spin` icons inside async submit buttons.
- **Toast Notifications (`src/components/ui/sonner.tsx`)**:
  - Mounted once at `top-center` inside `src/routes/__root.tsx`. Used for auth updates, queue additions/removals, reservation confirmations, clipboard copy, request submission, and session end.
- **JsonLd (`src/components/gradpass/json-ld.tsx`)**:
  - Renders `<script type="application/ld+json">` safely for structured data builders in `src/lib/seo.ts`.

---

## 4. Design System (`src/styles.css`)

- **Color Format**: All tokens use `oklch()` inside `:root` and `.dark`, mapped to Tailwind utilities via `@theme inline`.
  - **Light palette highlights**: `--background: oklch(0.965 0.018 245)`, `--foreground: oklch(0.24 0.06 268)`, `--primary: oklch(0.5 0.21 266)`, `--primary-glow: oklch(0.68 0.16 232)`, `--destructive: oklch(0.58 0.22 22)`.
  - **Semantic tags**: `--licensed` / `--licensed-foreground` (cobalt tint), `--open` / `--open-foreground` (mint tint).
  - **Tool icon tints**: `--tint-cobalt`, `--tint-mint`, `--tint-peach`, `--tint-lilac`, `--tint-rose`.
- **Dark / Light Mode**: Full `.dark` token overrides exist in `src/styles.css` with `@custom-variant dark (&:is(.dark *))`.
- **Typography**:
  - Display headings (`h1–h3`, `.font-display`): `Bricolage Grotesque` (loaded in `__root.tsx` `head()`).
  - Body/UI (`.font-sans`): `Figtree`.
- **Border Radius**: Base `--radius: 1rem` (`rounded-2xl` controls, `rounded-3xl` cards, `rounded-[2rem]` hero/section panels, `rounded-full` nav bars, buttons, badges, and filter pills).
- **Glass Surfaces & Shadows**:
  - `.glass` — 24px blur, 175% saturation, translucent gradient, rim highlight, `--shadow-glass-value`.
  - `.glass-strong` — 30px blur, higher opacity for modals, pass card, mobile tab bar, and launch canvas.
  - `.glass-chip` — 14px blur for inputs, badges, pills, and nested cards.
  - `.glass-sheen` — radial specular rim highlight pseudo-element.
  - `--shadow-glow-value` — cobalt drop shadow + top inset specular line for primary actions.
- **Responsive Breakpoints**: Standard Tailwind breakpoints (`sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px). Desktop header nav activates at `lg`; mobile fixed bottom nav renders below `lg`.
- **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` disables `.orb` drift and `.animate-rise`.

---

## 5. Functionality and User Interactions

- **Add tools to session queue**: Clicking `+` on any `ToolCard` or `Add to session queue` on `/tools/$toolId` calls `useWorkspaceStore.addItem`, persists to `localStorage`, increments the header queue badge, and triggers a confirmation toast. Re-adding the same `toolId + variantId` merges hours (clamped `1–12`).
- **Increase or decrease hours / seats**: Stepper buttons on `/tools/$toolId` and `WorkspaceItemCard` update hours (`1–12`) or seats (`1–variant.maxSeats`), disabling buttons cleanly at min/max bounds.
- **Select tool variations (access editions)**: On `/tools/$toolId`, users switch between `Cloud browser session`, `Local EDU license key`, and `Group lab block` (or open-source equivalents). Defaults for hours and max seats update dynamically and propagate to both queue items and `/launch/$toolId?variant=...`.
- **Search and filter tools**: On `/library`, typing in search updates URL param `q`, clicking license pills updates `license`, and clicking subject chips updates `cat` (via TanStack Router `replace: true`). Pressing `⌘K`/`Ctrl+K` anywhere in `_portal` opens `SearchModal` across tools, projects, and courses.
- **Register and log in**: `/register` validates with Zod and calls `authApi.register`, creating an unverified session and navigating to `/verify-email`. `/login` validates credentials, stores session + token in `useAuthStore`, and redirects to `redirect` or `/library`.
- **Verify email**: `/verify-email` accepts a 6-digit OTP via `input-otp`, supports resend with a 30-second cooldown, verifies against `authApi.verifyEmail` (preview code `246810`), flips `user.emailVerified = true`, and unlocks `/library`.
- **Submit reservation (place order)**: On `/workspace`, users pick a course folder, add an optional team note, and submit. `useCreateOrderMutation` persists the reservation, clears the queue, updates the `orders` query cache, and displays a confirmation card with reference number (`GP-2026-XXXX`).
- **View reservation history**: `/identity` fetches `useOrdersQuery` and lists every submitted reservation with status badge, reference ID, course, tools/editions, hours, seats, and notes.

---

## 6. State Management

- **Zustand Stores (`src/stores/`)**:
  - `auth-store.ts` (`gradpass-auth`): `user`, `token`, `isAuthenticated`, `pendingVerificationEmail`, `hasHydrated`.
  - `workspace-store.ts` (`gradpass-workspace-queue`): `items: WorkspaceItem[]`, `hasHydrated`, plus pure selectors (`selectTotalItems`, `selectTotalHours`, `selectTotalSeats`).
  - `ui-store.ts` (ephemeral): `searchOpen` flag for `SearchModal`.
- **SSR-Safe Persistence & Hydration**: Both persisted stores use a `safeStorage()` helper that falls back to a no-op storage during SSR when `window` is undefined, and set `hasHydrated: true` via `onRehydrateStorage`.
- **React Query (`src/hooks/use-gradpass-queries.ts`)**:
  - Configured per-request in `src/router.tsx` (`staleTime: 60s`, `gcTime: 5m`, `retry: 1`, `refetchOnWindowFocus: false`) so SSR requests never leak cached data.
  - Centralized `queryKeys` factory.
  - Optimistic cache updates with rollback on error for `useToggleRequestVoteMutation` and `useTogglePortalMutation`.
- **Loading & Error States**: Queries return explicit `isLoading`, `isError`, and `refetch` states rendered with glass skeletons and retry cards. Mutations disable submit buttons and show toast errors on failure.

---

## 7. API Integration (`src/lib/api-client.ts`)

All endpoints currently use a typed in-memory mock adapter seeded from `src/lib/gradpass-data.ts` so swapping in a live backend only requires changing the transport inside `src/lib/api-client.ts`.

| Method  | Endpoint                        | Auth     | Payload / Query                                | Response                 |
| ------- | ------------------------------- | -------- | ---------------------------------------------- | ------------------------ |
| `POST`  | `/api/auth/login`               | Public   | `{ email, password }`                          | `{ user, token }`        |
| `POST`  | `/api/auth/register`            | Public   | `{ name, email, department, level, password }` | `{ user, token }`        |
| `POST`  | `/api/auth/verify-email`        | Session  | `{ email, code }`                              | `{ verified, user }`     |
| `POST`  | `/api/auth/resend-verification` | Session  | `{ email }`                                    | `{ sent: true }`         |
| `POST`  | `/api/auth/logout`              | Bearer   | —                                              | `{ ok: true }`           |
| `GET`   | `/api/auth/me`                  | Bearer   | —                                              | `UserAccount`            |
| `GET`   | `/api/tools`                    | Optional | `?q=&license=&cat=`                            | `Tool[]`                 |
| `GET`   | `/api/tools/:id`                | Optional | —                                              | `Tool`                   |
| `GET`   | `/api/projects`                 | Bearer   | —                                              | `{ courses, projects }`  |
| `GET`   | `/api/requests`                 | Bearer   | —                                              | `{ requests, votedIds }` |
| `POST`  | `/api/requests`                 | Bearer   | `{ tool, course, reason }`                     | `ToolRequest`            |
| `POST`  | `/api/requests/:id/vote`        | Bearer   | —                                              | `{ request, voted }`     |
| `GET`   | `/api/orders`                   | Bearer   | —                                              | `ReservationOrder[]`     |
| `POST`  | `/api/orders`                   | Bearer   | `{ course, note?, items }`                     | `ReservationOrder`       |
| `GET`   | `/api/portals`                  | Bearer   | —                                              | `Portal[]`               |
| `PATCH` | `/api/portals/:id`              | Bearer   | `{ connected }`                                | `Portal`                 |
| `GET`   | `/api/admin/overview`           | Admin    | —                                              | `AdminOverviewResponse`  |

Errors throw a typed `ApiError(message, status, code)` so UI forms and mutations display consistent messages.

---

## 8. SEO and Performance

- **Route Metadata**: Every route defines its own `head()` with `title`, `description`, OpenGraph (`og:title`, `og:description`, `og:type`), and `twitter:card`. Utility/session routes (`/verify-email`, `/workspace`, `/launch/$toolId`) set `robots: "noindex"`.
- **SSR**: Powered by TanStack Start with route loaders (`tools.$toolId.tsx`, `launch.$toolId.tsx`) delivering immediate metadata and `notFound()` HTTP handling.
- **JSON-LD Structured Data (`src/lib/seo.ts` + `src/components/gradpass/json-ld.tsx`)**:
  - `Organization` schema in `__root.tsx`
  - `WebApplication` schema on `/`
  - `SoftwareApplication` + `BreadcrumbList` schemas on `/tools/$toolId`
- **Skeletons & Layout Stability**: `ToolCardSkeleton`, `StatCardSkeleton`, and `ProjectSectionSkeleton` mirror final card geometry.
- **Caching**: `QueryClient` uses `staleTime: 60s`, `gcTime: 5m`, and `placeholderData: (prev) => prev` on filtered library queries for zero flicker while filtering.

---

## 9. Code Architecture

```text
src/
├── components/
│   ├── gradpass/          # Domain components (ToolCard, SearchModal, Footer, etc.)
│   └── ui/                # Reusable Radix/shadcn primitives
├── hooks/
│   ├── use-gradpass-queries.ts  # React Query hooks & queryKeys factory
│   └── use-mobile.tsx
├── lib/
│   ├── api-client.ts      # Typed REST contract + mock adapter
│   ├── gradpass-data.ts   # Single source of sample seed data & domain types
│   ├── seo.ts             # JSON-LD builders
│   └── utils.ts           # cn() class merger
├── routes/
│   ├── __root.tsx         # Root HTML shell, QueryClientProvider, Toaster, Org JSON-LD
│   ├── _portal.tsx        # Shared glass navigation shell + SearchModal + Footer
│   ├── _portal/           # Signed-in pages (library, tools.$toolId, workspace, projects, requests, identity, admin)
│   ├── index.tsx          # Public landing page
│   ├── login.tsx          # Sign in
│   ├── register.tsx       # Registration
│   ├── verify-email.tsx   # OTP email verification
│   └── launch.$toolId.tsx # Full-screen browser session (outside _portal)
├── stores/
│   ├── auth-store.ts      # Persisted auth session
│   ├── workspace-store.ts # Persisted session queue (cart equivalent)
│   └── ui-store.ts        # Global modal state
├── test/                  # Vitest suites
├── router.tsx             # Per-request QueryClient & TanStack Router factory
├── routeTree.gen.ts       # Auto-generated — do not edit manually
└── styles.css             # Tailwind v4 @theme inline OKLCH tokens & glass utilities
```

**Coding Standards**:

- Strict TypeScript (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noPropertyAccessFromIndexSignature`).
- Always use `glass`, `glass-strong`, `glass-chip`, and `glass-sheen` utilities rather than ad-hoc `backdrop-blur` classes.
- Never edit generated files (`src/routeTree.gen.ts`).
- Keep sample data centralized in `src/lib/gradpass-data.ts`.

---

## 10. Implementation Requirements

### Must Remain Unchanged

- `src/styles.css` Liquid Glass token system and utility classes (`glass`, `glass-strong`, `glass-chip`, `glass-sheen`).
- Signed-in pages nested under `src/routes/_portal/`; full-screen tool session outside `_portal` at `src/routes/launch.$toolId.tsx`.
- Per-request `QueryClient` instantiation inside `src/router.tsx` (prevents cross-request SSR data leaks).
- Auto-generated `src/routeTree.gen.ts` managed by TanStack Router Vite plugin.

### Recommended Next Improvements (When Connecting a Live Backend)

- Replace the in-memory mock adapter in `src/lib/api-client.ts` with `fetch()` calls pointing at `import.meta.env.VITE_API_URL`, attaching the Bearer token from `useAuthStore.getState().token` (or HttpOnly session cookies).
- Gate `_portal` routes with a real auth `beforeLoad` redirect once real accounts are enabled.
- Replace the SVG preview canvas in `src/routes/launch.$toolId.tsx` with the live browser-streaming embed.
- Add a dark/light mode toggle wired to `.dark` class toggling on `<html>` (all `.dark` OKLCH tokens are already defined in `src/styles.css`).
