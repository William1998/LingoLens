LingoLens Development Status & Roadmap
✅ Phase 1: Transcript Feature - COMPLETE
What We Built
 Translation Generation System

generate-translations.ts
 script
Batch processing (50 sentences at a time)
Chinese translations via Gemini AI
Vocabulary word linking
Rate limiting and error handling
 Transcript Data Types

TranscriptEntry
 and 
TranscriptData
 interfaces
transcript-loader.ts
 utility
 Tabbed UI Component

Replaced 
VocabularyPanel
 with 
ContentPanel
Two tabs: Transcript (default) | Vocabulary
Responsive layout (desktop: right side, mobile: below video)
 Transcript Tab Features

Scrollable sentence list with English + Chinese
Clickable timestamps → jump to video time
Yellow highlighting for vocabulary words
Click vocab word → switch to Vocabulary tab
Auto-scroll to current sentence during playback
Active sentence highlighting
 Difficulty Analysis System

analyze-difficulty.ts
 script
AI-based CEFR level detection
Filename override support
Integrated into discover-videos --analyze-difficulty
Scripts Available
npm run generate-translations              # All videos
npm run generate-translations -- --videos=video-food-001
npm run generate-translations -- --category=engineering
npm run discover-videos --analyze-difficulty
npm run analyze-difficulty <file.ttml>
Known Issues
 Video player stretching → Fixed with self-start class
 BR tags showing as "skin,and" → Fixed parser to handle mixed content arrays
 Missing playback controls → Fixed layout
 Wrong playback speeds → Added 0.75x, removed 2x
 "BBC Learning English" in all titles → Removed from auto-generation
 BR tags still need better handling (see Phase 2)
🎯 Phase 2: Content Enhancement & Quality (NEXT)
2A: Subtitle Sanitization ⭐ HIGH PRIORITY
Problem: BR tags in TTML causing "skin,and" instead of "skin, and"

Current Status:

Parser handles mixed content arrays
Still some edge cases failing
Solution Options:

Pre-process TTML files (Recommended)

Create scripts/sanitize-ttml.ts
Read TTML, replace <br /> with actual space character
Save cleaned version
Run once on all files
AI-based cleaning (Alternative)

Use Gemini to detect and fix spacing issues
More robust but slower
Decision Needed: Which approach?

2B: Video Metadata Enhancement
Better Descriptions
Current: First subtitle sentence (often incomplete)

"In 1990, the Italian government..."  ← Not very descriptive
Proposed:

AI-generated summaries via Gemini
Extract key topics, themes, learning outcomes
2-3 sentence descriptions
Script: scripts/generate-descriptions.ts

npm run generate-descriptions -- --videos=video-engineering-001
AI Prompt:

Analyze this video transcript and create a 2-3 sentence description for language learners.
Transcript: [full text]
Focus on:
- Main topic/theme
- Key vocabulary areas
- What learners will gain
Return concise, engaging description.
Better Thumbnails
Current: Generic placeholder (gear icon)

Options:

Extract from video (Recommended for now)

Use ffmpeg to extract frame at 10% mark
Save as .jpg thumbnail
Fast, automatic
AI-generated (Future enhancement)

Generate thematic images based on content
Use Gemini to create image prompts
More appealing but slower
Script: scripts/generate-thumbnails.ts

ffmpeg -i video.mp4 -ss 00:00:30 -frames:v 1 thumbnail.jpg
2C: Content Guardrails
Purpose: Filter inappropriate/sponsored content before adding to library

Script: scripts/check-content.ts

AI Prompt:

Analyze this video transcript for content appropriateness.
Flag if contains:
- Sponsored content or advertisements
- Sexual content or innuendo
- Profanity or crude language
- Inappropriate topics for language learners
- Political or sensitive topics
Return JSON:
{
  "appropriate": true/false,
  "flags": ["sponsored", "profanity", etc.],
  "severity": "low" | "medium" | "high",
  "reasoning": "brief explanation"
}
Workflow:

# Before adding new video
npm run check-content -- public/videos/new/video-new-001.ttml
# Batch check
npm run check-content -- --category=engineering
🌟 Phase 3: User Engagement Features
3A: Favorite Sentences ⭐ NEW
Feature: Users can save favorite sentences for review

UI Changes:

Add star icon to each transcript entry
Click to toggle favorite
Visual indicator (filled/outlined star)
Filter to show only favorites
Data Storage:

// localStorage or IndexedDB
interface FavoriteSentence {
  videoId: string
  sentenceIndex: number
  timestamp: string
  english: string
  chinese: string
  savedAt: string
}
New Tab: [Transcript] [Vocabulary] [Favorites]

Component: components/favorites-tab.tsx

3B: Learning Progress Tracking
Videos watched
Time spent per category
Vocabulary mastered
Sentences reviewed
3C: Spaced Repetition for Vocabulary
Review schedule based on Anki algorithm
Flashcard mode
Quiz mode
🎨 Phase 4: UI/UX Polish
4A: Onboarding Flow
User selects:

Difficulty level (Beginner/Intermediate/Advanced)
Daily time commitment (15/30/60 minutes)
Learning goals (vocabulary/listening/both)
Preferred categories
Filters video recommendations accordingly

4B: Mobile Optimization
Touch-friendly controls
Swipe gestures
Responsive transcript layout
Offline support (PWA)
4C: Accessibility
Keyboard shortcuts
Screen reader support
High contrast mode
Adjustable text size
🔐 Phase 5: Authentication & Monetization
5A: Auth System
User accounts
Login/signup flow
Password reset
Email verification
5B: Subscription Model
Free tier (limited videos)
Pro tier (all content + features)
Payment integration
Username/password sales system
📊 Immediate Next Steps (Phase 2A)
Option 1: Quick Fix (Recommended)
Create TTML sanitization script
Run on all existing files
Test with wellness video
Regenerate transcripts
Timeline: 30 minutes

Option 2: Comprehensive Content Pipeline
Sanitize TTML
Generate better descriptions
Extract video thumbnails
Check content appropriateness
Timeline: 2-3 hours

🤔 Questions for You
Subtitle Sanitization: Pre-process TTML files or use AI cleaning?
Thumbnails: Extract from video or wait for AI generation?
Content Guardrails: Apply retroactively to existing videos?
Favorites Feature: High priority or wait until Phase 3?
Which Phase 2 items should we tackle first?
Current File Structure
public/videos/
  ├── category/
      ├── video-xxx-001.mp4              # Video
      ├── video-xxx-001.ttml             # Subtitles (needs sanitization)
      ├── video-xxx-001.transcript.json  # ✅ Translations
      ├── video-xxx-001.vocab.json       # ✅ Vocabulary
      └── video-xxx-001.jpg              # ❓ Thumbnail (future)
data/
  └── videos.ts                          # ✅ Metadata
scripts/
  ├── discover-videos.ts                 # ✅ Auto-discovery
  ├── generate-translations.ts           # ✅ Translations
  ├── extract-vocabulary.ts              # ✅ Vocabulary
  ├── analyze-difficulty.ts              # ✅ Difficulty
  ├── sanitize-ttml.ts                   # ❓ TTML cleanup (next)
  ├── generate-descriptions.ts           # ❓ Descriptions (future)
  ├── generate-thumbnails.ts             # ❓ Thumbnails (future)
  └── check-content.ts                   # ❓ Guardrails (future)
Summary
Completed: Transcript feature with translations, vocabulary linking, tabbed UI, difficulty analysis In Progress: TTML sanitization (br tag fix) Next Up: Content enhancement (descriptions, thumbnails, guardrails) Future: User features (favorites, progress tracking, auth)

Ready to proceed with Phase 2A (sanitization)?