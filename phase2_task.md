LingoLens 2-Week Sprint Tasks
Phase 1: Better Video Titles (30 min)
 Investigate existing title generation code - ❌ Not found
 Create 
scripts/generate-titles.ts
 with AI - ✅ COMPLETE
 Test on sample videos - ✅ COMPLETE
 Batch process all videos - ✅ 4/4 with transcripts
 Update 
data/videos.ts
 - ⚠️ Partial (only videos with transcripts)
Phase 2: Subtitle Cleanup Script (1-2 hrs)
 Review existing 
scripts/sanitize-ttml.ts
 - ✅ COMPLETE & READY
 Test on problematic videos - ✅ COMPLETE
 Batch process all TTML files - ✅ 1/24 sanitized, 23/24 already clean
 Verify fixes - ✅ COMPLETE
Phase 3: Calendar Tracking (2-3 hrs)
 Check for existing watch tracking code - ✅ 
use-user-progress.ts
 EXISTS
 Build calendar UI component - ✅ COMPLETE
 Add calendar to app layout - ✅ Integrated into ProgressStatsModal
 Test tracking accuracy - ✅ Using existing tracking from Phase 1
Phase 4: Flashcards Feature (5-6 hrs)
 Research existing favorites/review code - ✅ 
use-favorites.ts
 EXISTS
 Design spaced repetition algorithm - NEW
 Create flashcard data model - NEW
 Build components/flashcard-viewer.tsx - NEW
 Implement review scheduling - NEW
 Add study mode UI - NEW
 Test SRS algorithm
Phase 5: Auth System (Future)
 Research Next.js auth solutions (NextAuth.js vs custom)
 Design user schema (username, password, email)
 Implement login/signup flow
 Add password hashing (bcrypt)
 Create user management system
 Integrate with username/password sales model
 Add session management
 Protect routes and user data