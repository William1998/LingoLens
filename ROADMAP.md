# LingoLens Development Roadmap

**Last Updated:** January 8, 2026

---

## ✅ Completed Phases

### Phase 1: Transcript Feature - COMPLETE
- ✅ Translation generation system with Gemini AI
- ✅ Transcript data types and loader utilities
- ✅ Tabbed UI component (Transcript | Vocabulary)
- ✅ Clickable timestamps, auto-scroll, active highlighting
- ✅ Difficulty analysis system (CEFR levels)
- ✅ Yellow highlighting for vocabulary words

### Phase 3A: Favorite Sentences - COMPLETE
- ✅ Star icon for favoriting sentences, videos, and words
- ✅ `useFavorites` hook with localStorage
- ✅ `FavoritesPanel` component with tabs
- ✅ Search and filter by source video

---

## 🎯 Current Priority: Next 2 Weeks (~10-12 hours)

### 1. Better Video Titles (30 min) ✅ Easy Win
**Status:** Ready to start  
**Maps to:** Phase 2B - Video Metadata Enhancement  
**Goal:** Replace generic "00x" titles with descriptive names

**Tasks:**
- [ ] Create `scripts/generate-titles.ts` using AI
- [ ] Analyze video content to generate engaging titles
- [ ] Update `data/videos.ts` with new titles
- [ ] Test on 5-10 videos before batch processing

**AI Prompt Template:**
```
Analyze this video transcript and generate a concise, engaging title (max 60 chars).
Focus on: main topic, key learning outcome, appeal to language learners.
Transcript: [excerpt]
```

---

### 2. Calendar Tracking (2-3 hrs) ⭐ High Impact
**Status:** Ready to start  
**Maps to:** Phase 3B - Learning Progress Tracking  
**Goal:** Track daily video watch time with visual calendar

**Tasks:**
- [ ] Create `hooks/use-watch-history.ts` for tracking playback time
- [ ] Design calendar UI component (monthly view)
- [ ] Color-code days by minutes watched (0-15-30-60+)
- [ ] Add daily goal setting (15/30/60 min options)
- [ ] Store data in localStorage (username-scoped)
- [ ] Display streak counter and progress stats

**UI Location:** New "Progress" tab in main layout

**Data Structure:**
```typescript
interface WatchHistory {
  userId: string
  dailyGoal: 15 | 30 | 60
  days: Record<string, {  // "2026-01-08"
    minutesWatched: number
    videosWatched: string[]
  }>
}
```

---

### 3. Subtitle Cleanup Script (1-2 hrs) 📝 Quality Boost
**Status:** Ready to start  
**Maps to:** Phase 2A - Subtitle Sanitization  
**Goal:** Fix `<br />` tags causing "skin,and" spacing issues

**Tasks:**
- [ ] Complete `scripts/sanitize-ttml.ts` (file already exists!)
- [ ] Read TTML files, replace `<br />` with proper spaces
- [ ] Handle edge cases (multiple `<br />`, nested tags)
- [ ] Run on all existing TTML files
- [ ] Verify fixes with problematic videos
- [ ] Regenerate translations if needed

**Command:**
```bash
npm run sanitize-ttml -- --category=all
npm run sanitize-ttml -- --videos=video-wellness-001
```

---

### 4. Flashcards Feature (5-6 hrs) 🎴 Major Feature
**Status:** Design phase  
**Maps to:** Phase 3C - Spaced Repetition for Vocabulary  
**Goal:** Spaced repetition system for vocabulary review

**Tasks:**
- [ ] Research spaced repetition algorithm (SM-2 or Leitner)
- [ ] Design flashcard data model
- [ ] Create `components/flashcard-viewer.tsx`
- [ ] Implement review scheduling logic
- [ ] Add "Study" button to FavoritesPanel for words
- [ ] Track review history and success rates
- [ ] Show daily review count and upcoming reviews

**Data Model:**
```typescript
interface FlashcardReview {
  wordId: string
  easinessFactor: number  // SM-2 algorithm
  interval: number        // days until next review
  repetitions: number
  nextReview: string      // ISO date
  reviewHistory: {
    date: string
    quality: 0 | 1 | 2 | 3 | 4 | 5  // 0=fail, 5=perfect
  }[]
}
```

**UI Flow:**
1. User clicks "Study Flashcards" → shows due cards
2. Front: English word + sentence context
3. User tries to recall Chinese meaning
4. Flip card → shows answer
5. Rate difficulty (Again | Hard | Good | Easy)
6. Algorithm schedules next review

---

## 📋 Remaining Backlog (Phase 2-5)

### Phase 2B: Video Metadata Enhancement (Remaining)
- [ ] AI-generated video descriptions (2-3 sentences)
- [ ] Better thumbnails (extract from video or AI-generate)
- [ ] Script: `generate-descriptions.ts`, `generate-thumbnails.ts`

### Phase 2C: Content Guardrails
- [ ] `scripts/check-content.ts` for inappropriate content
- [ ] Flag sponsored content, profanity, sensitive topics
- [ ] Batch check before adding new videos

### Phase 3B: Learning Progress Tracking (Remaining)
- [ ] Vocabulary mastered counter
- [ ] Time spent per category breakdown
- [ ] Weekly/monthly reports

### Phase 4: UI/UX Polish
- [ ] Onboarding flow (difficulty, goals, time commitment)
- [ ] Mobile optimization (touch controls, swipe gestures)
- [ ] Subtitle font/size settings
- [ ] Keyboard shortcuts
- [ ] Breadcrumb navigation review

### Phase 5: Authentication & Monetization
- [ ] User accounts and login system
- [ ] Auth system for username/password sales
- [ ] Subscription tiers (free vs pro)
- [ ] Payment integration

---

## 🔄 Development Workflow

### Current Sprint (2 Weeks)
```
Week 1:
- Day 1-2: Better Video Titles (30 min) ✅
- Day 2-4: Subtitle Cleanup Script (1-2 hrs) 📝
- Day 5-7: Calendar Tracking (2-3 hrs) ⭐

Week 2:
- Day 1-5: Flashcards Feature (5-6 hrs) 🎴
- Day 6-7: Testing, Polish, Documentation
```

### Post-Sprint Priorities
1. Video descriptions & thumbnails (Phase 2B)
2. Content guardrails (Phase 2C)
3. Onboarding flow (Phase 4A)
4. Mobile optimization (Phase 4B)

---

## 📊 Current Stats
- **Videos:** Multiple categories (food, engineering, wellness, etc.)
- **Features Complete:** Transcript, Vocabulary, Favorites, Difficulty Analysis
- **Scripts Available:** 
  - `discover-videos`, `generate-translations`
  - `extract-vocabulary`, `analyze-difficulty`
  - `sanitize-ttml` (in progress)

---

## 🎯 Success Metrics
- [ ] All videos have descriptive titles (not "00x")
- [ ] BR tag spacing issues resolved 100%
- [ ] Users can track daily watch time
- [ ] Users can review flashcards on schedule
- [ ] Mobile experience is smooth
- [ ] Auth system supports username/password sales

---

## Notes
- Mobile optimization is a cross-cutting concern (affects all features)
- Some items from old TO DO.md integrated above
- Auth system needed before selling accounts (Phase 5)
