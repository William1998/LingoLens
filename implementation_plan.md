# LingoLens — Updated Implementation Plan

## What's Already Done ✅

| Feature | Key Files |
|---|---|
| Video library, player, subtitle sync | [enhanced-video-player.tsx](file:///c:/dreamcentre/LingoLens/components/enhanced-video-player.tsx), [data/videos.ts](file:///c:/dreamcentre/LingoLens/data/videos.ts) |
| AI vocabulary extraction | [lib/ai-client.ts](file:///c:/dreamcentre/LingoLens/lib/ai-client.ts), scripts |
| Sentence highlighting on timestamp | [transcript-tab.tsx](file:///c:/dreamcentre/LingoLens/components/transcript-tab.tsx) |
| Playback speed control | [enhanced-video-player.tsx](file:///c:/dreamcentre/LingoLens/components/enhanced-video-player.tsx) |
| Subtitle font/size settings | [subtitle-settings-panel.tsx](file:///c:/dreamcentre/LingoLens/components/subtitle-settings-panel.tsx) |
| Favorites (videos + words) | [use-favorites.ts](file:///c:/dreamcentre/LingoLens/hooks/use-favorites.ts), [favorites-panel.tsx](file:///c:/dreamcentre/LingoLens/components/favorites-panel.tsx) |
| Flashcard review (SM-2 SRS) | [use-flashcards.ts](file:///c:/dreamcentre/LingoLens/hooks/use-flashcards.ts), [flashcard-viewer.tsx](file:///c:/dreamcentre/LingoLens/components/flashcard-viewer.tsx) |
| Calendar + daily goals | [calendar-view.tsx](file:///c:/dreamcentre/LingoLens/components/calendar-view.tsx), [daily-goal-selector.tsx](file:///c:/dreamcentre/LingoLens/components/daily-goal-selector.tsx) |
| Level/XP system + confetti | [level-config.ts](file:///c:/dreamcentre/LingoLens/lib/level-config.ts), [level-up-modal.tsx](file:///c:/dreamcentre/LingoLens/components/level-up-modal.tsx) |
| i18n (EN/ZH toggle) | [locales/en.json](file:///c:/dreamcentre/LingoLens/locales/en.json), [locales/zh.json](file:///c:/dreamcentre/LingoLens/locales/zh.json) |
| Content scripts (titles, thumbnails, descriptions, TTML, etc.) | `scripts/` — 10+ scripts |

---

## What's NOT Yet Built ❌

### Auth (Priority 1 — Needed for monetization)
- Login/registration (empty scaffolding only)
- Server-side user data (all in localStorage now)
- Route protection / middleware
- Admin panel for managing sold credentials

### UX Polish (Priority 2)
- Onboarding flow (difficulty + daily goal on first login)
- Sentence-level favorites (star on transcript sentences)
- Favorites filters (difficulty, category, familiarity)
- Breadcrumb navigation audit

### Content Management (Priority 3)
- **Visual Video Pipeline Dashboard** — a web page showing the processing status of every video, with one-click buttons to run each pipeline step (replacing manual npm commands)

---

## Deployment Options

> [!IMPORTANT]
> Your choice here determines which database to use for auth. **Pick one before we start Phase A.**

### Option 1: Cloudflare Tunnel + NAS ⭐ Recommended MVP

```
Your NAS (running Next.js)
  └── Cloudflare Tunnel (free, no port forwarding needed)
       └── lingolens.yourdomain.com
```

- ✅ $0/month hosting
- ✅ SQLite works perfectly (local file)
- ✅ Videos served directly from NAS
- ✅ R2 for video CDN optional
- ✅ Fully accessible in China (Cloudflare has China CDN partnerships)
- ❌ Your NAS must stay on

**Database: SQLite** (`better-sqlite3`)

---

### Option 2: Cloudflare Pages + Workers + D1

```
Cloudflare Pages (Next.js build)
  └── Cloudflare Workers (serverless API)
       └── Cloudflare D1 (SQLite-compatible, serverless)
  └── Cloudflare R2 (video storage)
```

- ✅ $0/month on free tier
- ✅ D1 = SQLite-compatible but runs serverless
- ✅ Excellent China accessibility
- ✅ No NAS required
- ❌ Next.js needs some adaptation for Cloudflare's Workers runtime
- ❌ Cold starts on free tier

**Database: Cloudflare D1** (drop-in SQLite-compatible)

---

### Option 3: VPS (Alibaba/Tencent/Hetzner) + SQLite

```
VPS (e.g., Alibaba Cloud ECS) 
  └── PM2 running Next.js
  └── SQLite file on disk
  └── Cloudflare R2 for video CDN
```

- ✅ ~$5–15/month
- ✅ Best China performance on Alibaba/Tencent
- ✅ Full control, SQLite works
- ❌ Monthly fee

**Database: SQLite**

---

## Auth System Design (All Options Share This)

> [!NOTE]
> Admin-only registration confirmed. Users cannot self-register — you create all credentials and sell them. No forgot-password flow needed (users contact you).

### Tech Stack (fully China-safe, no external calls)

| Package | Purpose |
|---|---|
| `bcryptjs` | Password hashing (pure JS) |
| `jose` | JWT signing & verification (edge-compatible) |
| `better-sqlite3` | SQLite driver (Option 1 & 3) OR Cloudflare D1 (Option 2) |

### New Files — Auth

```
lib/
├── db.ts                    # Database init, users + progress + favorites tables
├── auth/
│   ├── password.ts          # hashPassword(), verifyPassword()
│   ├── jwt.ts               # signToken(), verifyToken()
│   └── session.ts           # getSession(), createSession(), destroySession()

app/
├── login/
│   └── page.tsx             # Login page (username + password)
├── admin/
│   └── page.tsx             # Admin panel: list users, create/disable credentials
├── api/
│   └── auth/
│       ├── login/route.ts   # POST login → set httpOnly JWT cookie
│       ├── logout/route.ts  # POST logout → clear cookie
│       └── me/route.ts      # GET → current user from token
│   └── user/
│       ├── progress/route.ts  # GET/PUT progress (replaces localStorage)
│       └── favorites/route.ts # GET/PUT favorites (replaces localStorage)

middleware.ts                # Protect all routes except /login

contexts/auth-context.tsx    # AuthProvider + useAuth() hook
types/auth.ts                # User, Session, LoginCredentials types
scripts/create-admin.ts      # CLI: create initial admin account
```

### Modified Files — Auth

| File | Change |
|---|---|
| [components/providers.tsx](file:///c:/dreamcentre/LingoLens/components/providers.tsx) | Wrap with `AuthProvider` |
| [hooks/use-user-progress.ts](file:///c:/dreamcentre/LingoLens/hooks/use-user-progress.ts) | Read/write via API instead of localStorage |
| [hooks/use-favorites.ts](file:///c:/dreamcentre/LingoLens/hooks/use-favorites.ts) | Read/write via API instead of localStorage |

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant middleware.ts
    participant API
    participant SQLite

    User->>Browser: Visits any page
    Browser->>middleware.ts: Request
    middleware.ts->>middleware.ts: Check JWT cookie
    alt No valid session
        middleware.ts->>Browser: Redirect to /login
        User->>Browser: Enter username + password
        Browser->>API: POST /api/auth/login
        API->>SQLite: bcrypt.verify()
        SQLite-->>API: User record
        API-->>Browser: Set httpOnly JWT cookie
    end
    Browser->>API: GET /api/user/progress
    API->>SQLite: Fetch by userId
    SQLite-->>API: Progress data
    API-->>Browser: JSON → render app
```

---

## All 8 Implementation Phases

| Phase | Scope | ~Hours |
|---|---|---|
| **A** — Database + auth logic | `lib/db.ts`, password/jwt/session utils | 2h |
| **B** — API routes | login/logout/me, user progress/favorites endpoints | 2h |
| **C** — Frontend auth | Login page, auth context, middleware, admin panel | 3h |
| **D** — Migrate data hooks | `use-user-progress`, `use-favorites` → API-backed | 2h |
| **E** — Admin credential manager | Create/disable users, show passwords to copy | 1h |
| **F** — Onboarding flow | First-login screen: pick difficulty + daily goal | 1h |
| **G** — UX polish | Sentence favorites (star icon), favorites filters, breadcrumb audit | 3h |
| **H** — Video Pipeline Dashboard | Visual admin page replacing npm commands | 4h |

**Total: ~18 hours**

---

## Phase H Detail: Video Pipeline Dashboard

This replaces the current workflow of running 6–8 separate npm commands. Drop a video in a folder → open the dashboard → see what's done, click to process what's missing.

### What It Looks Like

```
/admin/pipeline

┌─────────────────────────────────────────────────────────────────┐
│  Video Pipeline Dashboard                    [Run All Missing ▶] │
├──────────────────┬──────────┬────────┬──────┬──────┬────────────┤
│ Video            │Subtitles │Thumbn. │Vocab │Trans │ Status     │
├──────────────────┼──────────┼────────┼──────┼──────┼────────────┤
│ wellness-001     │    ✅    │   ✅   │  ✅  │  ✅  │ Ready      │
│ tech-005         │    ✅    │   ❌   │  ✅  │  ❌  │ 2 missing  │
│ food-003         │    ❌    │   ❌   │  ❌  │  ❌  │ New video  │
└──────────────────┴──────────┴────────┴──────┴──────┴────────────┘

[Click a cell to run just that step for that video]
[Click row to expand → see logs in real-time]
```

### New Files — Dashboard

```
app/admin/pipeline/
└── page.tsx              # Pipeline dashboard UI

app/api/admin/pipeline/
├── status/route.ts       # GET: scan public/videos/, return per-video status
└── run/route.ts          # POST: { videoId, step } → exec npm script, stream logs
```

The page calls the status API on load, shows a table, and when you click a button it POSTs to the run API which streams live terminal output back to the browser via Server-Sent Events (SSE).

---

## Verification Plan

1. **Auth**: Login → redirected from home → enter creds → land on home → close tab → reopen → still logged in
2. **Logout**: Logout → redirected to `/login` → old pages inaccessible
3. **User isolation**: Login as User A → add favorites → login as User B → favorites are empty
4. **Admin panel**: Create new user → login with those creds → works
5. **Mobile**: All new pages tested at 390px width
6. **Pipeline dashboard**: Add a video file → dashboard shows it as "New" → click buttons → steps run, logs stream
