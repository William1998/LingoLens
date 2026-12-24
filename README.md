# LingoLens

An open-source, self-hosted English learning web application that turns real-world videos into interactive listening, vocabulary, and spaced-repetition study sessions.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)

---

## Why LingoLens?

Learning English from authentic videos is far more engaging than textbook drills—until you have to pause every ten seconds to replay a line, look up an unfamiliar word, and manually build flashcards.

**LingoLens** brings those workflows together in one self-hosted app you can run locally for yourself, a study group, or a classroom:

- Watch curated or self-hosted English videos with synchronized **bilingual transcripts** (English + Chinese).
- Loop individual sentences for **shadowing and intensive listening**.
- Study **AI-extracted vocabulary** tagged with IPA pronunciation, CEFR levels (`A1`–`C2`), definitions, and exact video timestamps.
- Retain what you learn using **SM-2 spaced-repetition flashcards**, daily goals, streaks, and XP levels.

---

## Features

### Interactive Video Player
- **Sentence & Video Looping:** Switch between *Single Play*, *Video Loop*, and *Sentence Loop* modes for shadowing practice.
- **Playback Speeds:** `0.5x`, `0.75x`, `1x`, and `1.5x` with saved preference.
- **Customizable Subtitles:** Adjust subtitle font size, font family (Inter, Playfair, Sans-Serif, Monospace), and position (top, center, bottom).
- **Accessible Controls:** Full keyboard shortcuts (`Space` play/pause, `←`/`→` seek ±5s, `F` fullscreen, `M` mute) and touch swipe gestures (±5s).

### Bilingual Transcript & Vocabulary Insights
- **Click-to-Seek Transcripts:** Follow along with time-synced English subtitles and Chinese translations; jump to any line with a click.
- **AI Vocabulary Extraction:** Inspect key words per video with UK IPA phonetics, part of speech, CEFR difficulty badge, definitions, synonyms, and all timestamped occurrences in context.
- **Self-Assessment & Bookmarking:** Track word familiarity (*Remembered*, *Uncertain*, *Forgotten*) and bookmark videos, sentences, or words to your favorites.

### Spaced Repetition & Gamification
- **SM-2 Flashcards:** Review saved vocabulary in Study Mode with *Again / Hard / Good / Easy* ratings and automatic review scheduling.
- **Progress Tracking:** Daily watch-time goals (`10`–`60` min), learning streaks, an activity calendar, and a 10-level XP system (*Beginner* → *Grandmaster*).

### Library, Personalization & Self-Hosting
- **Rich Filtering:** Browse 10 topic categories (*Technology, Business, Culture, Food & Culinary, Education, Travel, Art & Design, Wellness, Engineering, Nature*) by difficulty, duration, watch status, and keyword search.
- **6 Themes & Bilingual UI:** Switch seamlessly between English and Chinese interfaces and 6 themes (*Light, Dark, Jade, Amber, Ruby, Sapphire*).
- **Multi-User SQLite Auth:** Lightweight JWT-cookie authentication with an onboarding wizard (`/onboarding`), per-user preferences/progress stored in SQLite (`data/lingolens.db`), and an admin dashboard (`/admin`) to manage accounts.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework** | Next.js 15 (App Router), React 19, TypeScript 5 |
| **Styling & UI** | Tailwind CSS, Framer Motion, Lucide React |
| **Database** | SQLite via `better-sqlite3` (WAL mode, zero external DB setup) |
| **Authentication** | `jose` (HS256 JWT cookies) + `bcryptjs` |
| **AI Content Pipeline** | OpenAI SDK (primary) + Google Gemini SDK (fallback) via `tsx` scripts |

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (20+ recommended) and **npm**
- **FFmpeg** *(optional)* — only needed if you run `npm run generate-thumbnails`
- **OpenAI API key** and/or **Google Gemini API key** *(optional)* — only needed for AI content-enrichment scripts (vocabulary extraction, translations, descriptions, difficulty analysis)

### 1. Clone the Repository

```bash
git clone https://github.com/William1998/LingoLens.git
cd LingoLens
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root (see `.env.local.example` and `.env.example`):

```env
# Recommended: set a strong random secret for JWT signing in production
JWT_SECRET=replace_with_a_long_random_string

# Optional: AI providers used by content-processing scripts
OPENAI_API_KEY=your_openai_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Create Your First Admin Account

Run the interactive admin setup script. This automatically initializes the local SQLite database at `data/lingolens.db` and creates your administrator user:

```bash
npm run create-admin
```

### 5. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:4500](http://localhost:4500) in your browser and sign in with the admin account you created. You can create additional learner accounts anytime at `/admin`.

---

## Adding Your Own Videos

Media files under `public/videos/` are intentionally excluded from git so you can host your own licensed, Creative Commons, or educational English videos.

### Folder Layout

Place `.mp4` videos and matching `.ttml` subtitle files under category folders in `public/videos/`:

```text
public/videos/
├── technology/
│   ├── video-tech-001.mp4
│   └── video-tech-001.ttml
├── business/
│   ├── video-biz-001.mp4
│   └── video-biz-001.ttml
└── ...
```

See [VIDEO_ORGANIZATION.md](./VIDEO_ORGANIZATION.md) for category codes and naming conventions.

### Content Processing Pipeline

After dropping new videos and `.ttml` subtitles into `public/videos/`, run the built-in CLI scripts to index and enrich your library:

```bash
npm run discover-videos        # Scan public/videos/ and update the video catalog
npm run sanitize-ttml          # Clean and validate TTML subtitle spacing
npm run generate-thumbnails    # Extract .jpg thumbnails via ffmpeg
npm run analyze-difficulty     # Classify videos as beginner / intermediate / advanced
npm run extract-vocab          # Extract CEFR-tagged vocabulary JSON with AI
npm run generate-translations  # Generate bilingual transcript translations
npm run generate-descriptions  # Generate video descriptions
npm run check-content          # Audit catalog completeness and missing assets
```

For full script flags and options, see [NPM_COMMANDS.md](./NPM_COMMANDS.md).

---

## Project Structure

```text
LingoLens/
├── app/                 # Next.js App Router pages & REST API routes
│   ├── admin/           # Admin user-management dashboard
│   ├── api/             # Auth, admin, user progress, favorites & preferences APIs
│   ├── favorites/       # Saved videos, sentences, words & flashcard study mode
│   ├── login/           # Authentication page
│   ├── onboarding/      # First-run theme, level, goal & topic setup
│   ├── settings/        # User profile, theme & learning preferences
│   └── video/[id]/      # Interactive video player & study workspace
├── components/          # Video player, transcript, vocab, flashcards, progress UI
├── contexts/            # Auth, theme, and i18n React contexts
├── data/                # Category definitions, video catalog & local SQLite DB
├── hooks/               # Flashcards (SM-2), repeat mode, gestures, progress & prefs
├── lib/                 # SQLite helpers, JWT/password auth, subtitle parsers, AI client
├── locales/             # UI localization files (en.json, zh.json)
├── scripts/             # CLI tools for video discovery, AI enrichment & admin setup
└── types/               # Shared TypeScript interfaces
```

---

## Contributing

Contributions are welcome! Whether you want to fix a bug, add a new UI or translation language, improve the player, or expand the content pipeline, feel free to get involved:

1. Fork the repository at [github.com/William1998/LingoLens](https://github.com/William1998/LingoLens).
2. Create a feature branch (`git checkout -b feat/your-feature`).
3. Commit your changes with a clear message.
4. Push to your fork and open a Pull Request.

### Ideas for Contributions
- Additional UI & subtitle translation languages beyond English/Chinese
- Support for more subtitle formats (`.srt`, `.vtt`) out of the box
- Docker / Docker Compose setup for one-command self-hosting
- Microphone recording & pronunciation feedback for sentence shadowing
- Unit and end-to-end test coverage

---

## License

This project is open source and licensed under the [MIT License](./LICENSE).
