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
Phase 3.5: Quick Fixes & Enhancements (1 hr)
 Add daily goal customization UI - ✅ COMPLETE
 Round XP display to integers - ✅ COMPLETE
 Create auto-generated subtitle cleanup script - ✅ COMPLETE
Phase 4: Flashcards Feature (5-6 hrs)
 Research existing favorites/review code - ✅ 
use-favorites.ts
 EXISTS
 Create Flashcard Data Model & Store - ✅ 
use-flashcards.ts
 Build Flashcard Viewer Component (Front/Back) - ✅ 
flashcard-viewer.tsx
 Implement Spaced Repetition Algorithm (SM-2) - ✅ In hook
 Integrate with Favorites Panel - ✅ Added "Study Mode" button
 Add study mode UI - ✅ COMPLETE
 Test SRS algorithm - ✅ COMPLETE
Phase 5: Auth System (Future)
 Research Next.js auth solutions (NextAuth.js vs custom)
 Design user schema (username, password, email)
 Implement login/signup flow
 Add password hashing (bcrypt)
 Create user management system
 Integrate with username/password sales model
 Add session management
 Protect routes and user data


 ✅ Auto-title generation system complete!

What was created:

📝 scripts/generate-titles.ts - Intelligent title generator
📚 NPM command: npm run generate-titles
📖 Complete documentation in NPM_COMMANDS.md
Results:

✅ Processed 23 videos successfully
✅ Generated bilingual titles (English + Chinese)
✅ Examples:
"Work-Life Balance & Workplace Stress" / "工作与生活平衡及职场压力"
"Technology That Won't Go Away" / "永不过时的科技"
"Food & Culinary Arts" / "美食与烹饪艺术"
How it works:

Analyzes vocabulary words & definitions in vocab.json
Identifies themes (workplace, technology, health, engineering, etc.)
Generates contextual, descriptive titles
Adds title and title_zh fields to vocab.json files
Skips videos that already have titles
Next time: Just run npm run generate-titles after adding new videos!