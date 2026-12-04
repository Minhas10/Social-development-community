# Kallyan — Community Events

Kallyan is a community social-service platform built with **Next.js (App Router)**, **Tailwind CSS v4**, and **BetterAuth**, connected to an **Express + MongoDB** backend. Users can discover upcoming and past community drives, join events with one click, and organize or manage their own initiatives.

## Features

- **Event Discovery**: Browse upcoming drives by category (`Clean-up`, `Relief Drive`, `Education`, `Environment`, `Health Camp`, `Food Drive`, etc.) and explore completed past events.
- **Event Management**: Authenticated organizers can create, edit, and delete their own events.
- **Volunteer Participation**: Join events with one click and track registered drives on the **Joined Events** page.
- **Authentication**: Email/password sign-up & login (with password validation: uppercase, lowercase, minimum 6 characters, plus optional profile picture upload or URL) and **Google OAuth** powered by **BetterAuth** with JWT support.
- **Dark / Light Mode**: Persistent theme switcher in the navbar with system preference fallback and zero-flash initialization.

## Tech Stack

- **Framework**: Next.js 16.5 (App Router, Turbopack, React Compiler)
- **UI**: React 19, Tailwind CSS v4, `lucide-react`, `react-icons`
- **Authentication**: `better-auth` (`@better-auth/mongo-adapter`, `jwt`, `nextCookies`)
- **Database & API**: MongoDB + Express server (`NEXT_PUBLIC_SERVER_URL`)

## Prerequisites

- Node.js 20+
- A running MongoDB instance / Atlas cluster
- The Express backend server (`Social-development-platform-server`) running on `http://localhost:8000`

## Environment Variables

Create a `.env` file in the root of `Social-development-platform-client`:

```env
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=your_mongodb_connection_string
NEXT_PUBLIC_SERVER_URL=http://localhost:8000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

## Getting Started

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Start the Express backend server** (in `Social-development-platform-server`, default port `8000`).

3. **Run the Next.js development server:**

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Build the production bundle
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint

## Key Routes

| Route | Description |
| --- | --- |
| `/` | Landing page with hero, features, upcoming drives, past events, gallery, and newsletter |
| `/events` | Upcoming events explorer with category filters and past events section |
| `/events/[id]` | Event details and volunteer join card |
| `/create-event` | Create a new community event (protected) |
| `/manage-events` | Manage and delete organized events (protected) |
| `/manage-events/[id]/edit` | Edit an existing event (organizer only) |
| `/joined-events` | View events you have joined (protected) |
| `/login` | Sign in with email/password or Google |
| `/signup` | Create an account with optional profile picture and password rules |

## Project Structure

```text
src/
├── proxy.js                         # Session guard for protected routes
└── app/
    ├── api/auth/[...all]/route.js   # BetterAuth API handler
    ├── components/                  # Navbar, Footer, ThemeToggle, EventCard, EventForm, JoinButton, etc.
    ├── context/AuthContext.jsx      # Auth state & actions
    ├── create-event/page.js
    ├── data/mockEvents.js
    ├── events/
    │   ├── page.js
    │   └── [id]/
    │       ├── page.js
    │       └── not-found.js
    ├── joined-events/page.js
    ├── lib/
    │   ├── auth.js                  # Server BetterAuth config
    │   ├── auth-client.js           # Client BetterAuth instance
    │   ├── events.js                # Authenticated client event actions
    │   ├── events-api.js            # Public Express server fetch helpers
    │   ├── getTokenFromClient.js
    │   └── getTokenFromServer.js
    ├── login/page.js
    ├── manage-events/
    │   ├── page.js
    │   └── [id]/edit/page.js
    ├── protected/ProtectedRoute.jsx
    ├── signup/page.js
    ├── globals.css
    ├── layout.js
    └── page.js
```
