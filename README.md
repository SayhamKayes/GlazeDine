# GlazeDine

**GlazeDine** is a full-stack, animated modern culinary dining and restaurant operations platform. It pairs a high-craft customer storefront—featuring a scroll-driven **Dish Orbit Carousel**, searchable menu catalog, live shopping bag with server-authoritative checkout, and a bilingual **Gemini AI Culinary Concierge**—with a real-time **Admin Operations Panel** synchronized over **Server-Sent Events (SSE)**.

---

## Table of Contents

- [About GlazeDine](#about-glazedine)
- [Recent Changes & Highlights](#recent-changes--highlights)
- [Key Features](#key-features)
- [Architecture Diagram](#architecture-diagram)
- [Real-Time Sync & Order Flow](#real-time-sync--order-flow)
- [Tech Stack & How It Was Built](#tech-stack--how-it-was-built)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Running & Testing GlazeDine](#running--testing-glazedine)
- [Admin Panel First-Run Setup](#admin-panel-first-run-setup)

---

## About GlazeDine

GlazeDine is engineered as a unified restaurant experience that bridges editorial visual storytelling with live back-office operations:

- **For Guests (Storefront — Port `3000`)**: Explore featured signature dishes through an interactive orbital showcase powered by **GSAP & ScrollTrigger**, filter the full seasonal menu by category or ingredients, watch chef preparation previews, ask the **GlazeDine AI Culinary Concierge** for personalized recommendations (in English or Bengali), and place delivery orders with real-time pricing, tax, and free-delivery threshold calculations.
- **For Restaurant Staff (Admin Panel — Port `3001` or `/admin`)**: Manage dishes, curate which items appear in the orbital showcase, track and advance live orders, assign couriers, manage customer/staff accounts, and customize GlazeDine's storefront branding, story copy, hours, delivery fee, and announcements—all reflected instantly on connected storefronts via SSE without page reloads.

---

## Recent Changes & Highlights

- **GlazeDine Rebrand (`index.html`)**: Updated application document `<title>` and Open Graph (`og:title`) metadata to **GlazeDine | Animated Culinary Dining & Admin Platform**.
- **Dual-Portal Server Architecture (`server.ts`)**: Single TypeScript entrypoint running Express 4 + Vite middleware (in development) or static production builds (`dist/`), serving both the GlazeDine Storefront on port `3000` and a dedicated standalone Admin Portal on port `3001` via `<meta name="restaurant-portal" content="storefront | admin" />` injection.
- **Real-Time Live Synchronization (`backend/core/events.ts` & `src/hooks/useLiveSync.ts`)**: Added `/api/events` SSE streaming with 25-second heartbeats and automatic client reconnection so menu edits, reactions, order placements, courier updates, and branding changes sync live across sessions.
- **Server-Side AI Culinary Concierge (`backend/ai_assistant/`)**: Integrated `@google/genai` on the backend so the Gemini API key stays strictly server-side while grounding recommendations in the live available GlazeDine menu.
- **Secure Admin Authentication (`backend/core/auth.ts`)**: Implemented first-run admin password setup with `crypto.scryptSync` salted hashing, timing-safe verification, and 12-hour HMAC-SHA256 signed bearer tokens.

---

## Key Features

### Customer Storefront
- **Interactive Dish Orbit Carousel**: Pinned scroll-driven showcase (`GSAP` + `ScrollTrigger`) where plated dishes orbit across the viewport, accompanied by morphing pastel SVG arcs (`arcPath`), animated two-weight `Outfit` typography, chef cards, rating badges, thumbnail strips, keyboard/swipe navigation, live dish likes/reactions (`POST /api/products/:id/react`), and instant add-to-order actions.
- **Full Seasonal Menu Catalog**: Live search across dish names and ingredients, category tabs (`All`, `Mains`, `Seafood`, `Salads`, `Morning`, `Desserts`), sorting (`Curated order`, `Highest rated`, `Price: low to high`, `Price: high to low`), and animated dish cards using `motion/react`.
- **Chef Table Preview Modal**: Interactive spinning dish presentation with chef notes, kitchen origin, prep time, rating, ingredient list, and direct add-to-order button.
- **Live Order Bag & Checkout Drawer**: Sliding cart drawer with quantity controls, automatic free-delivery threshold progress calculation, tax breakdown, validated delivery checkout form, and instant order confirmation numbers.
- **AI Culinary Concierge Drawer**: Live conversational assistant powered by Google Gemini (`@google/genai`), aware of GlazeDine's live menu, prices, ingredients, opening hours, and delivery policy. Supports English and Bengali and renders clickable recommended dish cards with one-click **Add** buttons.
- **Editorial Story Section**: Dynamic brand narrative, dining room photography, and chef plating visuals customizable from Site Settings.

### Dynamic Admin Panel
- **Overview Dashboard**: Live KPIs including total revenue, active orders, total orders, available dishes, featured orbit count, available couriers, user count, and average menu rating.
- **Products Manager**: Full CRUD for dishes, pricing, categories, ingredients, accent colors, availability toggle, sort order, and `featuredInOrbit` curation.
- **Orders Manager**: Live order queue with workflow progression (`Pending` -> `Preparing` -> `Out for Delivery` -> `Delivered` / `Cancelled`), courier assignment, and order removal.
- **Couriers Manager**: Manage delivery fleet profiles, vehicles, zones, ratings, completed deliveries, and availability status (`Available`, `On Delivery`, `Off Duty`).
- **Users Manager**: Manage customer and staff records (`Customer`, `Chef`, `Manager`, `Admin`), active status, and order counts (new storefront checkout customers are automatically synced into the user directory).
- **Site Settings Manager**: Live customization of GlazeDine's brand name, tagline, announcement banner, hero backdrop, kitchen story copy/images, contact details, opening hours, delivery fee, free-delivery threshold, and tax rate.

---

## Architecture Diagram

```mermaid
flowchart TB
    subgraph Clients["Browser Clients"]
        SF["GlazeDine Storefront<br/>http://localhost:3000"]
        AP["GlazeDine Admin Panel<br/>http://localhost:3001 or /admin"]
    end

    subgraph Frontend["Frontend Application (React 19 + TypeScript + Tailwind CSS v4)"]
        Router["AppRouter<br/>(Portal Meta & History API)"]
        Ctx["RestaurantContext<br/>(Global State, Cart & Auth Token)"]
        SyncHook["useLiveSync Hook<br/>(EventSource /api/events)"]
        UI["Storefront UI<br/>DishOrbitCarousel (GSAP) · MenuCatalog (Motion)<br/>CartDrawer · AiConciergeDrawer · ChefVideoModal"]
        AdminUI["Admin UI<br/>AdminAuthGate · Overview · Products<br/>Orders · Couriers · Users · SiteSettings"]
        ApiClient["apiService<br/>(Fetch REST Client)"]
    end

    subgraph Server["Unified Node.js Server (server.ts)"]
        SFExpress["Express App — Storefront<br/>(Port 3000)"]
        AdminExpress["Express App — Standalone Admin<br/>(Port 3001)"]
        ViteMW["Vite Middleware (Dev)<br/>or Static dist/ (Prod)<br/>+ Portal Meta Injection"]
    end

    subgraph Backend["Modular Express Backend (backend/)"]
        API["apiRouter (/api)"]
        ProductsMod["products/<br/>CRUD + Live Reactions"]
        OrdersMod["order/<br/>Server-Side Pricing & Status"]
        CouriersMod["couriers/<br/>Fleet CRUD"]
        UsersMod["users/<br/>Accounts & Auto-Sync"]
        AIMod["ai_assistant/<br/>Menu-Grounded Concierge"]
        SettingsMod["api/views.ts<br/>Settings, Overview & Auth"]
    end

    subgraph Core["Core Infrastructure & External Services"]
        Auth["core/auth.ts<br/>scrypt Hash + HMAC-SHA256 Bearer"]
        EventBus["core/events.ts<br/>SSE Broadcaster (25s Heartbeat)"]
        DB["core/database.ts<br/>In-Memory Cache + Atomic JSON Write"]
        JsonFile[("data/restaurant-db.json<br/>(Auto-Seeded Persistence)")]
        Gemini["Google Gemini API<br/>(@google/genai)"]
    end

    SF --> SFExpress
    AP --> AdminExpress
    AP -. "/admin route" .-> SFExpress

    SFExpress --> ViteMW
    AdminExpress --> ViteMW
    ViteMW --> Router

    Router --> Ctx
    Ctx --> UI
    Ctx --> AdminUI
    Ctx --> ApiClient
    SyncHook <--> |"SSE Stream"| EventBus

    ApiClient --> |"/api/* REST"| SFExpress
    ApiClient --> |"/api/* REST"| AdminExpress
    SFExpress --> API
    AdminExpress --> API

    API --> ProductsMod
    API --> OrdersMod
    API --> CouriersMod
    API --> UsersMod
    API --> AIMod
    API --> SettingsMod

    ProductsMod & OrdersMod & CouriersMod & UsersMod & SettingsMod --> Auth
    ProductsMod & OrdersMod & CouriersMod & UsersMod & SettingsMod --> DB
    ProductsMod & OrdersMod & CouriersMod & UsersMod & SettingsMod --> EventBus
    DB <--> JsonFile
    AIMod --> DB
    AIMod <--> |"Server-Side SDK"| Gemini
```

---

## Real-Time Sync & Order Flow

```mermaid
sequenceDiagram
    participant Guest as Guest Storefront (Port 3000)
    participant API as GlazeDine Express API
    participant DB as Atomic JSON Store (restaurant-db.json)
    participant SSE as SSE Event Bus (/api/events)
    participant Admin as Admin Panel (Port 3001)

    Note over Guest,Admin: Both portals maintain a persistent EventSource connection to /api/events

    Guest->>API: POST /api/orders (items + delivery info)
    API->>DB: Validate items, compute server-side subtotal/tax/delivery, save order & sync customer
    DB-->>API: Atomic write complete (.tmp -> rename)
    API->>SSE: broadcastChange("orders", "created") & broadcastChange("users", "synced")
    API-->>Guest: 201 Created (Order Confirmation)
    SSE-->>Admin: event: sync { topic: "orders" }
    Admin->>API: GET /api/overview & GET /api/orders (Bearer token)
    API-->>Admin: Updated KPIs & live order list

    Admin->>API: PUT /api/products/:id (Edit price or Orbit featured flag)
    API->>DB: Persist updated dish
    API->>SSE: broadcastChange("products", "updated")
    SSE-->>Guest: event: sync { topic: "products" }
    Guest->>API: GET /api/products
    API-->>Guest: Updated live menu & Dish Orbit Carousel
```

---

## Tech Stack & How It Was Built

| Layer | Technology | Version / Details | Purpose in GlazeDine |
| --- | --- | --- | --- |
| **UI Framework** | React & React DOM | `^19.0.1` | Component-driven UI for both Storefront and Admin portals |
| **Language** | TypeScript | `^7.0.2` | End-to-end static typing shared between `src/` and `backend/` |
| **Build Tool** | Vite (`@vitejs/plugin-react`) | `^8.3.0` | Fast HMR dev middleware (embedded in Express) and optimized production bundling |
| **Styling** | Tailwind CSS (`@tailwindcss/vite`) | `^4.3.3` | Utility-first styling, editorial neutral palette, responsive layouts |
| **Scroll & Orbital Animations** | GSAP + ScrollTrigger | `^3.15.1` | Pinned orbital dish carousel, SVG arc morphing, directional wipe typography |
| **UI Transitions** | Motion (`motion/react`) | `^12.23.24` | Spring-animated Cart & AI Concierge drawers, modal transitions, catalog reveals |
| **Icons & Typography** | Lucide React, Outfit, Plus Jakarta Sans, JetBrains Mono | `^0.546.0` | Crisp iconography, display headings, body copy, and tabular numeric pricing |
| **Backend Server** | Express.js | `^4.21.2` | REST API routing, CORS allowlisting, dual-port storefront/admin hosting, SSE |
| **TS Execution** | `tsx` | `^4.21.0` | Runs `server.ts` and native Node.js TypeScript unit tests directly |
| **AI Integration** | Google GenAI SDK (`@google/genai`) | `^3.6.1` | Server-side Gemini culinary concierge grounded in live menu state |
| **Persistence** | Local JSON Database (`fs` atomic rename) | Built-in | Zero-dependency persistence in `data/restaurant-db.json` with auto-seeding |
| **Security & Auth** | Node `crypto` (`scryptSync`, HMAC-SHA256, `timingSafeEqual`) | Built-in | Passcode hashing, signed 12h admin bearer tokens, server-side pricing & sanitization |
| **Testing** | Node.js Built-in Test Runner (`node:test`, `node:assert/strict`) | Built-in | Unit tests for cart math, delivery thresholds, catalog filters, order pricing & status |

### Architectural Design Decisions
1. **Django-Inspired Modular Backend**: The `backend/` directory is organized by domain (`products`, `order`, `couriers`, `users`, `ai_assistant`, `api`, `restaurant`, `core`), separating `models.ts`, `serializers.ts`, and `views.ts` for clean maintainability.
2. **Server-Authoritative Checkout**: Client carts store only `{ productId, quantity }`; final unit prices, subtotals, tax, and free-delivery waivers are always recomputed and validated on the server (`backend/order/serializers.ts`) before saving.
3. **Atomic JSON Storage**: Every write serializes to `data/restaurant-db.json.tmp` and atomically renames over `data/restaurant-db.json` (`backend/core/database.ts`), preventing partial or corrupted writes.
4. **Custom Vite Asset Copy Plugin**: `vite.config.ts` includes a `copy-unbundled-src-assets` plugin so root-relative editorial images under `src/assets/images/` resolve cleanly in production builds as well as dev mode.

---

## Project Structure

```text
restaurant_app/
├── server.ts                          # Dual-port Express + Vite entrypoint (Storefront :3000 & Admin :3001)
├── index.html                         # GlazeDine HTML shell, fonts & Open Graph metadata
├── vite.config.ts                     # Vite + React + Tailwind v4 + asset copy plugin
├── tsconfig.json                      # TypeScript compiler configuration
├── package.json                       # Dependencies and npm scripts
├── .env.example                       # Environment variable template
├── data/
│   └── restaurant-db.json             # Auto-seeded JSON database (products, orders, couriers, users, settings)
├── public/
│   └── assets/dishes/                 # Top-down dish WebP cutouts, room backdrop & Outfit font
├── backend/
│   ├── restaurant_env/env.ts          # dotenv loader & typed environment config
│   ├── restaurant/
│   │   ├── settings.ts                # Ports, CORS origins, API prefix & DB path
│   │   ├── urls.ts                    # CORS middleware & /api mounting
│   │   ├── wsgi.ts                    # Express application factory
│   │   └── asgi.ts                    # Async server adapter
│   ├── core/
│   │   ├── types.ts                   # Shared domain interfaces (DishProduct, OrderRecord, SiteSettings, etc.)
│   │   ├── database.ts                # In-memory cache + atomic JSON persistence
│   │   ├── seed.ts                    # Default menu, orders, couriers, users & site settings seed
│   │   ├── auth.ts                    # scrypt passcode hashing & HMAC-SHA256 bearer auth
│   │   ├── events.ts                  # Server-Sent Events (SSE) client registry & broadcaster
│   │   └── validation.ts              # Input sanitization, clamping & safe asset URL validation
│   ├── api/                           # /health, /events, /auth/*, /settings, /overview routes
│   ├── products/                      # Dish CRUD & live reaction endpoints
│   ├── order/                         # Authoritative order creation, status progression & courier assignment
│   ├── couriers/                      # Delivery fleet CRUD endpoints
│   ├── users/                         # Customer & staff account CRUD endpoints
│   └── ai_assistant/                  # Gemini API culinary concierge service & /chat route
└── src/
    ├── main.tsx                       # React 19 root mount
    ├── App.tsx                        # Wraps AppRouter with RestaurantProvider
    ├── index.css                      # Tailwind v4 & custom typography utilities
    ├── routers/AppRouter.tsx          # Storefront vs. Admin portal router
    ├── Context/RestaurantContext.tsx   # Global menu, settings, cart, auth & live sync context
    ├── hooks/useLiveSync.ts           # SSE EventSource hook with auto-reconnect
    ├── services/api.ts                # Typed REST API client
    ├── utils/
    │   ├── restaurantLogic.ts         # Cart totals, orbit selection, catalog filtering & order transitions
    │   └── restaurantLogic.test.ts    # Unit tests (node:test)
    ├── Layouts/
    │   ├── MainLayout.tsx             # Storefront chrome (Navbar + Footer)
    │   └── AdminLayout.tsx            # Admin sidebar navigation shell
    ├── pages/
    │   ├── HomePage.tsx               # GlazeDine storefront composition
    │   └── AdminPage.tsx              # GlazeDine admin console composition
    └── components/
        ├── ui/dish-orbit-carousel.tsx # GSAP ScrollTrigger orbital dish showcase
        ├── Navbar.tsx                 # Sticky navigation bar with live order bag counter
        ├── MenuCatalog.tsx            # Searchable, filterable, sortable seasonal menu
        ├── StorySection.tsx           # Editorial kitchen story section
        ├── CartDrawer.tsx             # Animated cart & delivery checkout drawer
        ├── AiConciergeDrawer.tsx      # Animated Gemini AI culinary assistant drawer
        ├── ChefVideoModal.tsx         # Dish preparation preview modal
        ├── Footer.tsx                 # Contact, hours & storefront footer
        └── admin/                     # AdminAuthGate, OverviewTab, Products/Orders/Couriers/Users/SiteSettings managers
```

---

## API Reference

All endpoints are served under `/api` on both port `3000` and port `3001`. Protected endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server health and configured storefront/admin ports |
| `GET` | `/api/events` | Public | Server-Sent Events (SSE) stream for live updates (`sync` events) |
| `GET` | `/api/auth/status` | Public | Returns whether first-run admin setup is needed and token validity |
| `POST` | `/api/auth/bootstrap` | Public* | Sets initial admin password (only when not yet configured) |
| `POST` | `/api/auth/login` | Public | Verifies admin passcode and issues a 12-hour HMAC bearer token |
| `GET` | `/api/settings` | Public | Returns live GlazeDine branding, story copy, hours, and pricing config |
| `PUT` | `/api/settings` | Admin | Updates site settings and broadcasts live changes via SSE |
| `GET` | `/api/overview` | Admin | Returns aggregated dashboard KPIs (revenue, active orders, ratings, counts) |
| `GET` | `/api/products` | Public | Lists all menu dishes sorted by `sortOrder` |
| `GET` | `/api/products/:id` | Public | Fetches a single dish by ID |
| `POST` | `/api/products` | Admin | Creates a new menu dish |
| `PUT` | `/api/products/:id` | Admin | Updates an existing menu dish |
| `DELETE` | `/api/products/:id` | Admin | Deletes a menu dish |
| `POST` | `/api/products/:id/react` | Public | Increments or decrements a dish's like count (`{ "delta": 1 \| -1 }`) |
| `GET` | `/api/orders` | Admin | Lists all orders sorted newest first |
| `POST` | `/api/orders` | Public | Validates items, calculates authoritative pricing, creates order & syncs user |
| `PATCH` | `/api/orders/:id` | Admin | Updates order status and/or assigned courier |
| `DELETE` | `/api/orders/:id` | Admin | Deletes an order record |
| `GET / POST / PUT / DELETE` | `/api/couriers` (`/:id`) | Admin | Full CRUD for delivery couriers |
| `GET / POST / PUT / DELETE` | `/api/users` (`/:id`) | Admin | Full CRUD for customer and staff accounts |
| `POST` | `/api/ai-assistant/chat` | Public | Sends a guest question to the Gemini-powered GlazeDine Culinary Concierge |

---

## Installation & Setup

### Prerequisites
- **Node.js** `v18+` (recommended `v20+` or `v22+`)
- **npm** (included with Node.js)
- A **Google Gemini API Key** (optional for storefront/admin browsing, required for the **GlazeDine AI Culinary Concierge**)

### Step 1: Clone the Repository
```bash
git clone <your-repository-url>
cd restaurant_app
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Copy `.env.example` to `.env` in the project root:

```bash
# macOS / Linux
cp .env.example .env

# Windows (PowerShell)
Copy-Item .env.example .env
```

Edit `.env` and add your `GEMINI_API_KEY` (and optional `ADMIN_PASSCODE`):

```env
GEMINI_API_KEY="your_gemini_api_key_here"
APP_URL="http://localhost:3000"
PORT=3000
ADMIN_PORT=3001
ADMIN_PASSCODE=
```

---

## Environment Variables

| Variable | Default | Required | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | `""` | For AI Concierge | Google Gemini API key used server-side by `backend/ai_assistant/service.ts` |
| `PORT` | `3000` | No | Main port serving the GlazeDine Storefront, `/admin`, and `/api` |
| `ADMIN_PORT` | `3001` | No | Dedicated standalone port for the GlazeDine Admin Panel |
| `APP_URL` | `http://localhost:3000` | No | Allowed origin URL for CORS when hosted remotely |
| `ADMIN_PASSCODE` | `""` | No | Fixed admin password. Leave blank to enable first-run password setup in the UI |
| `SESSION_SECRET` | Random 32-byte hex | No | HMAC signing secret for admin bearer tokens (auto-generated per boot if omitted) |
| `NODE_ENV` | `development` | No | Set to `production` to serve the prebuilt `dist/` bundle instead of Vite middleware |

---

## Running & Testing GlazeDine

### Development Mode
Starts both the **GlazeDine Storefront** (`http://localhost:3000`) and the **Standalone Admin Panel** (`http://localhost:3001`) with live Vite HMR:

```bash
npm run dev
```

- **Storefront**: `http://localhost:3000`
- **Admin Panel (Standalone)**: `http://localhost:3001`
- **Admin Panel (Embedded Route)**: `http://localhost:3000/admin`

### Production Build & Start
1. Build the frontend bundle into `dist/`:
   ```bash
   npm run build
   ```
2. Start the production server:
   ```bash
   # macOS / Linux
   NODE_ENV=production npx tsx server.ts

   # Windows (PowerShell)
   $env:NODE_ENV="production"; npx tsx server.ts
   ```
   *(On Node.js 22.6+, you can also run `NODE_ENV=production npm start`.)*

### Type Checking & Unit Tests
```bash
# Run TypeScript static typecheck
npm run lint

# Run unit tests (cart math, delivery thresholds, catalog search/sort, server-side order pricing)
npx tsx --test src/utils/restaurantLogic.test.ts

# Clean production build artifacts
npm run clean
```

---

## Admin Panel First-Run Setup

1. Open **`http://localhost:3001`** (or **`http://localhost:3000/admin`**).
2. If `ADMIN_PASSCODE` is not set in `.env`, GlazeDine displays a **First-Run Setup** screen where you choose an initial admin password (minimum 6 characters). It is salted and hashed with `scrypt` and saved into `data/restaurant-db.json`.
3. Once signed in, you can open **Site Settings** to customize GlazeDine's live brand name, announcement bar, story copy, hours, delivery fees, and menu items—every change syncs immediately to open storefronts.

---

<div align="center">
  Built for <strong>GlazeDine</strong> — Animated Culinary Dining &amp; Real-Time Restaurant Operations Platform.
</div>
