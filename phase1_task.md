LingoLens - Phase 1 MVP Task List
Overview
Build local/NAS-based MVP with video categorization, playback controls, and AI vocabulary extraction.

1. Data Structure & Mock Content (Foundation)
1.1 Video Metadata System
 Create types/video.ts with TypeScript interfaces
VideoMetadata (id, title, category, filename, subtitle, difficulty)
Category type (8 categories)
VocabularyWord (extended with sentence context)
 Create data/videos.json with 3-5 sample videos
Include all 8 categories
Mix of provided subtitles and TBD subtitles
 Create data/categories.ts with category definitions
Name (English + Chinese)
Color scheme for each category
Icon (optional)
1.2 Sample Content Preparation
 Prepare 3-5 sample videos (5-10 min each)
At least one per major category
Store in public/videos/ or mapped NAS path
 Prepare/generate SRT files for samples
Use existing SRTs if available
Run Faster-Whisper locally for missing ones
 Create mock vocabulary data for testing
JSON files with extracted words
Map to subtitle timestamps
2. Video Library & Category UI
2.1 Category Filter Component
 Create components/category-filter.tsx
Horizontal scrollable chip/tab layout
"All" + 8 category options
Active state styling
Click to filter videos
 Implement category color coding
Background colors for each chip
Consistent with dark/light mode
2.2 Video List/Grid Component
 Create components/video-card.tsx
Thumbnail (placeholder or video first frame)
Title + duration
Category badge
Difficulty indicator
Click to select video
 Create components/video-library.tsx
Grid layout (responsive)
Filter by selected category
Loading states
Empty state ("No videos in this category")
 Update 
app/page.tsx
 to show library view
2.3 Video Selection State
 Implement video selection logic
Click card → load video player view
Store selected video in state/context
"Back to Library" navigation
3. Enhanced Video Player
3.1 Video Player Component Upgrade
 Update 
components/video-player.tsx
Accept video URL prop (from selected video)
Load actual video file (not just placeholder)
Handle video load errors
Display video title
3.2 Playback Speed Control
 Add speed selector UI
Dropdown or button group
Options: 0.5x, 1x, 1.5x, 2x
Display current speed
 Implement playback rate change
video.playbackRate = speed
 Persist speed preference
localStorage per-video or global setting
3.3 Improved Player Controls
 Enhance progress bar
Show buffer progress
Draggable seek
Hover preview (optional)
 Add time display
Current time / Total duration
Format MM:SS
4. Subtitle Parsing & Display
4.1 SRT Parser
 Create lib/subtitle-parser.ts
Parse SRT format
Return array of SubtitleEntry (index, start, end, text)
Handle common SRT variations
 Add VTT parser (optional, if needed)
4.2 Subtitle Display
 Create components/subtitle-display.tsx
Overlay on video (optional)
Or display below video
Sync with video.currentTime
Highlight current subtitle
 Implement time synchronization
Update on video timeupdate event
Find active subtitle based on currentTime
5. AI Vocabulary Extraction
5.1 DeepSeek API Integration
 Set up DeepSeek API credentials
Environment variable DEEPSEEK_API_KEY
Add to .env.local
 Create lib/vocabulary-extractor.ts
Function to call DeepSeek API
Prompt engineering for B1-B2 vocabulary
Parse JSON response
Error handling
5.2 Extraction Prompt Design
 Design extraction prompt
Target: 8-10 words/phrases per video
CEFR B1-B2 level focus
Include: word, phonetic (UK), Chinese definition, context
 Test prompt with sample subtitles
Iterate based on quality of results
5.3 Vocabulary Processing
 Create lib/vocabulary-processor.ts
Map extracted words to subtitle timestamps
Find first occurrence in subtitles
Generate timeInSeconds for jumping
 Implement caching
Store results in localStorage
Key: videoId + subtitle hash
Avoid re-processing same video
6. Vocabulary Panel Enhancement
6.1 Sentence Context Feature
 Update VocabularyWord type
Add sentenceContext field (full sentence)
Add sentenceStartTime and sentenceEndTime
 Update vocabulary cards
Display word + sentence below
Initially collapsed, expand on hover/click
6.2 Sentence Highlighting & Scrolling
 Create components/sentence-viewer.tsx
Display all subtitle sentences in scrollable list
Highlight current sentence (based on video time)
Highlight vocabulary words within sentences
Auto-scroll to current sentence
 Integrate with vocabulary panel
Click timestamp → scroll to sentence
Highlight the clicked word within sentence
6.3 Timestamp Jump Synchronization
 Update timestamp click behavior
Set video.currentTime
Scroll vocabulary panel to sentence
Highlight the word in sentence viewer
Update toast to show sentence context (optional)
7. Two-Panel Layout with Sync
7.1 Layout Component
 Create components/video-layout.tsx
Left: Video player (60%)
Right: Tabbed panel (40%)
Tab 1: Vocabulary insights
Tab 2: Full transcript (sentence viewer)
 Make responsive
Stack vertically on mobile
Adjust split on tablet
7.2 Synchronization Logic
 Create shared video time context
contexts/video-time-context.tsx
Provide currentTime to all components
Update on video timeupdate event
 Connect all time-dependent components
Sentence viewer highlights current
Vocabulary cards show "currently playing" indicator
Progress bar updates
8. Testing & Polish
8.1 Integration Testing
 Test full workflow
Select category → filter works
Select video → loads correctly
Video plays → subtitles sync
Click timestamp → jumps and highlights
Change speed → persists
Navigate back → returns to library
 Test with 3-5 sample videos
Different categories
Different durations
With/without pre-generated vocab
8.2 Error Handling
 Video load failures
Show error message
Fallback UI
 Subtitle missing or parse error
Show fallback message
Offer to generate (Phase 2)
 API failures (DeepSeek)
Retry logic
Offline mode with cached data
8.3 UI/UX Polish
 Loading states for everything
Video loading spinner
"Extracting vocabulary..." message
Skeleton loaders
 Smooth transitions
Category switch animation
Video selection fade in
Panel scroll smooth
 Accessibility
Keyboard navigation
ARIA labels
Focus management
9. Development Tools
9.1 Scripts
 Create scripts/generate-vocab.ts
CLI tool to pre-process videos
Reads subtitle, calls API, saves JSON
Run manually for all 100 videos eventually
 Create scripts/validate-data.ts
Check videos.json integrity
Verify files exist
Validate subtitle format
9.2 Configuration
 Update .env.example
Document all required env vars
DEEPSEEK_API_KEY
VIDEO_BASE_PATH (for NAS mapping)
 Add README section
How to set up local videos
How to run vocab extraction
How to test with sample data
Estimated Timeline
Tasks 1-2 (Data + UI Structure): 2-3 days
Tasks 3-4 (Player + Subtitles): 2-3 days
Tasks 5-6 (AI + Vocab Panel): 3-4 days
Tasks 7-8 (Integration + Testing): 2-3 days
Task 9 (Tools + Docs): 1 day
Total: ~10-15 days of development

Phase 1 Success Criteria
✅ Can browse 100 videos by category
✅ Can play video with synced subtitles
✅ Can adjust playback speed (0.5x - 2x)
✅ Shows AI-extracted vocabulary with timestamps
✅ Clicking timestamp jumps video and highlights sentence
✅ Clean UI works in both light/dark mode
✅ Works in English and Chinese interface
✅ All data stored locally (NAS or public folder)

After Phase 1
We'll have a fully functional MVP you can use to study from your 100-video library. Phase 2 will focus on:

Migrating to Cloudflare Pages + R2
Pre-processing all 100 videos
Database storage for vocabulary
Faster-Whisper integration for missing subtitles
User progress tracking