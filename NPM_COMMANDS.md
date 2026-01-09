# LingoLens - npm Commands Reference

## Development Commands

### Start Development Server
```bash
npm run dev
```
Starts the Next.js development server on port 4500.
- Access at: `http://localhost:4500`
- Hot reload enabled
- For network access: `http://192.168.1.110:4500`

---

## Build & Production

### Build for Production
```bash
npm run build
```
Creates an optimized production build of the application.

### Start Production Server
```bash
npm start
```
Runs the production build (must run `npm run build` first).

### Run Linter
```bash
npm run lint
```
Checks code quality and style with ESLint.

---

## Video Processing Scripts

### 1. Discover Videos
```bash
npm run discover-videos
```
**Purpose**: Scans the `/public/videos` directory and updates `data/videos.ts` with video metadata.  
**When to run**: After adding new video files to the project.  
**Output**: Updates video catalog.

### 2. Generate Thumbnails
```bash
npm run generate-thumbnails
```
**Purpose**: Generates thumbnail images for each video.  
**When to run**: After adding new videos (requires `ffmpeg`).  
**Output**: Creates `.jpg` thumbnails in `/public/videos/thumbnails/`.

### 3. Generate Descriptions
```bash
npm run generate-descriptions
```
**Purpose**: Uses OpenAI to auto-generate video descriptions.  
**When to run**: After adding new videos without descriptions.  
**Requirements**: 
- `OPENAI_API_KEY` in `.env.local`
- Video files with transcripts
**Output**: Updates video metadata with AI-generated descriptions.

### 4. Analyze Difficulty
```bash
npm run analyze-difficulty
```
**Purpose**: Uses AI to determine video difficulty level (Beginner/Intermediate/Advanced).  
**When to run**: After adding new videos or if difficulty is missing.  
**Requirements**: `GEMINI_API_KEY` in `.env.local`  
**Output**: Updates video metadata with difficulty ratings.

### 5. Extract Vocabulary
```bash
npm run extract-vocab
```
**Purpose**: Extracts key vocabulary words from video transcripts using AI.  
**When to run**: After adding new videos or transcripts.  
**Requirements**: `OPENAI_API_KEY` in `.env.local`  
**Output**: Creates vocabulary JSON files in `/public/videos/vocabulary/`.

**Dry Run Mode:**
```bash
npm run extract-vocab:dry-run
```
Preview vocabulary extraction without saving files.

### 6. Generate Translations
```bash
npm run generate-translations
```
**Purpose**: Generates Chinese translations for English transcript segments.  
**When to run**: After adding new transcripts.  
**Requirements**: `OPENAI_API_KEY` in `.env.local`  
**Output**: Creates/updates translation JSON files in `/public/videos/translations/`.

### 7. Sanitize TTML
```bash
npm run sanitize-ttml
```
**Purpose**: Cleans and validates TTML subtitle files, fixes `<br />` tag spacing issues.  
**When to run**: After importing TTML subtitle files.  
**Output**: Sanitized TTML files with proper spacing.

**With Backup:**
```bash
npm run sanitize-ttml -- --backup
```

**For Specific Videos:**
```bash
# Single video (use video ID without .ttml extension)
npm run sanitize-ttml -- --videos=video-wellness-001

# Multiple videos
npm run sanitize-ttml -- --videos=video-wellness-001,video-food-001

# All videos in a category
npm run sanitize-ttml -- --category=wellness
```

### 8. Generate Video Titles
```bash
npm run generate-titles
```
**Purpose**: Auto-generates descriptive English and Chinese titles for videos by analyzing vocabulary themes.  
**When to run**: 
- After adding new videos with vocab.json files
- When video titles are missing or generic (e.g., "video-001")
- To improve title quality based on content

**How it works**:
1. Analyzes vocabulary words and definitions in `.vocab.json` files
2. Identifies main topics/themes (workplace, technology, health, etc.)
3. Generates contextual bilingual titles
4. Updates vocab.json files with `title` and `title_zh` fields

**Output**: 
- Adds `title` (English) and `title_zh` (Chinese) to each vocab.json
- Examples:
  - `video-biz-001` → "Work-Life Balance & Workplace Stress" / "工作与生活平衡及职场压力"
  - `video-tech-001` → "Technology That Won't Go Away" / "永不过时的科技"

**Note**: Skips videos that already have titles to avoid overwriting manual edits.

### 9. Sync Titles to Video Database
```bash
npm run sync-titles
```
**Purpose**: Updates `data/videos.ts` with the titles generated in vocab.json files.  
**When to run**:
- **REQUIRED after running `generate-titles`** to apply titles to the UI
- After manually editing titles in vocab.json files
- Whenever video titles need to be refreshed in the app

**How it works**:
1. Reads all `.vocab.json` files
2. Extracts `title` and `title_zh` fields
3. Updates the corresponding entries in `data/videos.ts`

**Important**: This is a **required second step** after title generation. The app displays titles from `videos.ts`, not directly from vocab.json.

**Workflow**:
```bash
npm run generate-titles  # Generate titles from vocabulary
npm run sync-titles       # Apply titles to the app
```

### 10. Clean Auto-Generated Subtitles
```bash
npm run clean-auto-subs
```
**Purpose**: Fixes common issues in YouTube auto-generated subtitles:
- Incorrect capitalization (all lowercase → proper case)
- Missing punctuation
- Poor spacing around punctuation
- Capitalizes proper nouns (YouTube, English, BBC, etc.)

**When to run**: After downloading videos with auto-generated captions.  
**Output**: Cleaned TTML files with proper formatting.

**Usage Examples:**
```bash
# Process all auto-generated subtitles
npm run clean-auto-subs

# Preview changes without saving
npm run clean-auto-subs -- --dry-run

# Create backups before cleaning
npm run clean-auto-subs -- --backup

# Clean specific video (use video ID without .ttml)
npm run clean-auto-subs -- --videos=video-tech-001

# Clean multiple videos
npm run clean-auto-subs -- --videos=video-tech-001,video-wellness-001

# Clean all videos in a category
npm run clean-auto-subs -- --category=technology
```

**Detection**: Script automatically detects auto-generated subtitles (80%+ lowercase text). Properly formatted files are skipped.

**Example Fixes:**
```
Before: "hello this is a video about youtube and learning english i hope you enjoy"
After:  "Hello this is a video about YouTube and learning English. I hope you enjoy."
```

### 9. Generate Titles
```bash
npm run generate-titles
```
**Purpose**: Uses AI to generate descriptive video titles from transcripts.  
**When to run**: After adding new videos or to replace generic titles.  
**Requirements**: `GEMINI_API_KEY` in `.env.local`  
**Output**: Updates `data/videos.ts` with AI-generated descriptive titles (max 60 chars).

**Usage:**
```bash
# Generate for all videos with transcripts
npm run generate-titles

# Preview without saving
npm run generate-titles -- --dry-run

# Generate for specific video
npm run generate-titles -- --videos=video-biz-001

# Generate for category
npm run generate-titles -- --category=engineering
```

### 10. Check Content
```bash
npm run check-content
```
**Purpose**: Validates that all required content files exist for each video.  
**When to run**: Before deploying or after adding new videos.  
**Output**: Report of missing transcripts, vocabulary, translations, or thumbnails.

---

## Downloading Videos with yt-dlp

### Download YouTube Playlist

**Example:**
```powershell
# Download TED-Ed playlist
.\yt-dlp -f "bv*+ba/b" --merge-output-format mp4 --write-subs --write-auto-subs --sub-langs "en" --sub-format ttml --sleep-interval 5 --max-sleep-interval 10 -o "%(playlist_index)03d - %(title)s.%(ext)s" "https://www.youtube.com/playlist?list=PLJicmE8fK0EiFRt1Hm5a_7SJFaikIFWPp"
```
---

### Download Single Video

**Example:**
```powershell
.\yt-dlp --no-playlist -f "bv*+ba/b" --merge-output-format mp4 --write-subs --write-auto-subs --sub-langs "en" --sub-format ttml -o "%(title)s.%(ext)s" "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
```

---

### Flag Explanations

| Flag | Purpose |
|------|---------|
| `-f "bv*+ba/b"` | Download best video + best audio, merge them |
| `--merge-output-format mp4` | Output as MP4 file |
| `--write-subs` | Download manual subtitles (if available) |
| `--write-auto-subs` | Download auto-generated subtitles (fallback) |
| `--sub-langs "en"` | Only download English subtitles |
| `--sub-format ttml` | **IMPORTANT**: LingoLens uses TTML format |
| `--sleep-interval 5` | Wait 5 seconds between downloads |
| `--max-sleep-interval 10` | Maximum wait time (avoids rate limits) |
| `--no-playlist` | Download single video, ignore playlist |
| `-o "%(title)s.%(ext)s"` | Output filename template |

---

### Advanced Download Options

**Download Only Specific Videos from Playlist:**
```powershell
# Download videos 1-10
.\yt-dlp --playlist-items 1-10 -f "bv*+ba/b" --merge-output-format mp4 --write-subs --write-auto-subs --sub-langs "en" --sub-format ttml -o "%(playlist_index)03d - %(title)s.%(ext)s" "PLAYLIST_URL"

# Download videos 5, 10, 15
.\yt-dlp --playlist-items 5,10,15 -f "bv*+ba/b" --merge-output-format mp4 --write-subs --write-auto-subs --sub-langs "en" --sub-format ttml -o "%(playlist_index)03d - %(title)s.%(ext)s" "PLAYLIST_URL"
```

**Limit Video Quality (Save Bandwidth):**
```powershell
# 1080p max
.\yt-dlp -f "bv*[height<=1080]+ba/b" --merge-output-format mp4 --write-subs --write-auto-subs --sub-langs "en" --sub-format ttml -o "%(title)s.%(ext)s" "VIDEO_URL"

# 720p max
.\yt-dlp -f "bv*[height<=720]+ba/b" --merge-output-format mp4 --write-subs --write-auto-subs --sub-langs "en" --sub-format ttml -o "%(title)s.%(ext)s" "VIDEO_URL"

# 480p max (smaller files)
.\yt-dlp -f "bv*[height<=480]+ba/b" --merge-output-format mp4 --write-subs --write-auto-subs --sub-langs "en" --sub-format ttml -o "%(title)s.%(ext)s" "VIDEO_URL"
```

**Download with Metadata:**
```powershell
# Include description, thumbnail, and metadata
.\yt-dlp -f "bv*+ba/b" --merge-output-format mp4 --write-subs --write-auto-subs --sub-langs "en" --sub-format ttml --write-description --write-thumbnail --add-metadata -o "%(title)s.%(ext)s" "VIDEO_URL"
```

---

### Organizing Downloads by Category

```powershell
# Download wellness videos to specific folder
.\yt-dlp -f "bv*+ba/b" --merge-output-format mp4 --write-subs --write-auto-subs --sub-langs "en" --sub-format ttml -o "wellness/%(playlist_index)03d - %(title)s.%(ext)s" "WELLNESS_PLAYLIST_URL"

# Download engineering videos
.\yt-dlp -f "bv*+ba/b" --merge-output-format mp4 --write-subs --write-auto-subs --sub-langs "en" --sub-format ttml -o "engineering/%(playlist_index)03d - %(title)s.%(ext)s" "ENGINEERING_PLAYLIST_URL"
```

---

### Troubleshooting

**Issue: No subtitles downloaded**
```powershell
# Check available subtitles first
.\yt-dlp --list-subs "VIDEO_URL"

# If only VTT available, download VTT and convert later
.\yt-dlp --write-subs --write-auto-subs --sub-langs "en" --sub-format "vtt" -o "%(title)s.%(ext)s" "VIDEO_URL"
```

**Issue: Download too slow**
```powershell
# Use aria2c for faster downloads (install aria2c first)
.\yt-dlp --external-downloader aria2c -f "bv*+ba/b" --merge-output-format mp4 --write-subs --write-auto-subs --sub-langs "en" --sub-format ttml -o "%(title)s.%(ext)s" "VIDEO_URL"
```

**Issue: Rate limited by YouTube**
```powershell
# Increase sleep intervals
.\yt-dlp -f "bv*+ba/b" --merge-output-format mp4 --write-subs --write-auto-subs --sub-langs "en" --sub-format ttml --sleep-interval 10 --max-sleep-interval 30 -o "%(title)s.%(ext)s" "VIDEO_URL"
```

---

### After Downloading

Once downloaded, move files to your LingoLens project:

```powershell
# Windows PowerShell
# Move videos to public/videos/
Move-Item "*.mp4" "c:\dreamcentre\LingoLens\public\videos\"

# Move subtitles to public/videos/ (same folder)
Move-Item "*.ttml" "c:\dreamcentre\LingoLens\public\videos\"

# Or organize by category
Move-Item "wellness-*.mp4" "c:\dreamcentre\LingoLens\public\videos\wellness\"
Move-Item "wellness-*.ttml" "c:\dreamcentre\LingoLens\public\videos\wellness\"
```

```bash
# macOS/Linux
# Move to project
mv *.mp4 ~/dreamcentre/LingoLens/public/videos/
mv *.ttml ~/dreamcentre/LingoLens/public/videos/

# Or by category  
mv wellness-*.mp4 ~/dreamcentre/LingoLens/public/videos/wellness/
mv wellness-*.ttml ~/dreamcentre/LingoLens/public/videos/wellness/
```

Then proceed with the video processing workflow below.

---

## Typical Workflow for Adding New Videos

When you add a new educational video to LingoLens:

### Step-by-Step with Examples

#### 1. Add Files to Project
```bash
# Add video and transcript to the correct directories
cp ~/Downloads/my-video.mp4 public/videos/
cp ~/Downloads/my-video.vtt public/videos/transcripts/
```

#### 2. Discover Videos
```bash
# Scan all videos in /public/videos/
npm run discover-videos

# NOTE: discover-videos does NOT support filtering by specific videos
# It always processes all .mp4 files found in /public/videos/
```
**What it does**: Updates `data/videos.ts` with metadata (title, category, duration, file paths)

---

#### 3. Generate Thumbnails
```bash
# Generate thumbnails for all videos
npm run generate-thumbnails

# Generate thumbnail for specific video (use video ID without .mp4)
npm run generate-thumbnails -- --videos=wellness-001

# Generate for multiple videos
npm run generate-thumbnails -- --videos=wellness-001,wellness-002

# Generate for all videos in a category
npm run generate-thumbnails -- --category=wellness

# Force regenerate existing thumbnails
npm run generate-thumbnails -- --force --videos=wellness-001
```
**Requirements**: 
- `ffmpeg` installed on your system
- Video files in `/public/videos/`

**Output**: Creates JPG thumbnails in `/public/videos/thumbnails/`

---

#### 4. Extract Vocabulary
```bash
# Extract vocab for all videos with transcripts
npm run extract-vocab

# Extract for specific video (use video ID without .mp4)
npm run extract-vocab -- --videos=wellness-001

# Extract for multiple videos
npm run extract-vocab -- --videos=wellness-001,wellness-002,video-food-001

# Extract for all videos in a category
npm run extract-vocab -- --category=food

# Dry run - preview without saving
npm run extract-vocab -- --dry-run

# Force regenerate even if vocab exists
npm run extract-vocab -- --force --videos=wellness-001
```
**Requirements**: `GEMINI_API_KEY` in `.env.local`

**Output**: Creates JSON files in `/public/videos/vocabulary/`
```json
// wellness-001.json
{
  "videoFile": "wellness-001.mp4",
  "vocabulary": [
    {
      "word": "mindfulness",
      "definition": "the practice of being aware of your body, mind, and feelings",
      "timestamp": 45.2,
      "context": "Practicing mindfulness can reduce stress"
    }
  ]
}
```

---

#### 5. Generate Translations
```bash
# Generate Chinese translations for all transcripts
npm run generate-translations

# Translate specific video (use video ID without .mp4 extension)
npm run generate-translations -- --videos=wellness-001

# Translate multiple specific videos
npm run generate-translations -- --videos=wellness-001,wellness-002,video-food-001

# Translate all videos in a category
npm run generate-translations -- --category=wellness

# Force regenerate existing translations
npm run generate-translations -- --force --videos=wellness-001
```
**Requirements**: `GEMINI_API_KEY` in `.env.local`

**Output**: Creates `.transcript.json` files next to each `.ttml` file

---

#### 6. Generate Descriptions (Optional)
```bash
# Auto-generate descriptions for all videos
npm run generate-descriptions

# Generate for specific video (use video ID without .mp4)
npm run generate-descriptions -- --videos=wellness-001

# Generate for multiple videos
npm run generate-descriptions -- --videos=wellness-001,wellness-002

# Generate for all videos in a category
npm run generate-descriptions -- --category=wellness

# Overwrite existing descriptions
npm run generate-descriptions -- --force --videos=wellness-001
```
**Requirements**: 
- `OPENAI_API_KEY` or `GEMINI_API_KEY` in `.env.local`
- Transcripts must exist

**Output**: Updates video metadata in `data/videos.ts` with AI-generated descriptions

---

#### 7. Analyze Difficulty
```bash
# NOTE: This script is primarily used internally by discover-videos
# To analyze difficulty, run discover-videos with --analyze-difficulty flag:

npm run discover-videos -- --analyze-difficulty
```
**Requirements**: `GEMINI_API_KEY` in `.env.local`

**Output**: Updates video metadata with difficulty level (Beginner/Intermediate/Advanced)

---

#### 8. Check Content
```bash
# Validate all videos have required files
npm run check-content

# Check only specific categories
npm run check-content -- --category=wellness

# Note: This script validates all videos, no single video filtering available
```
**Output**: Report showing:
- ✅ Videos with all required files
- ⚠️ Missing transcripts, vocabulary, translations, thumbnails
- 📊 Summary statistics

---

### Complete Workflow Example

```bash
# Scenario: Adding a new video "wellness-005.mp4"

# 1. Copy files
cp ~/Downloads/wellness-005.mp4 public/videos/
cp ~/Downloads/wellness-005.vtt public/videos/transcripts/

# 2. Update video catalog
npm run discover-videos

# 3. Generate thumbnail
npm run generate-thumbnails -- --videos=wellness-005

# 4. Extract vocabulary (preview first)
npm run extract-vocab -- --dry-run --videos=wellness-005
npm run extract-vocab -- --videos=wellness-005

# 5. Generate translations
npm run generate-translations -- --videos=wellness-005

# 6. Auto-generate description
npm run generate-descriptions -- --videos=wellness-005

# 7. Analyze difficulty (done automatically during discover-videos)
# If you need to re-analyze, run:
# npm run discover-videos -- --analyze-difficulty

# 8. Verify everything is ready
npm run check-content

# 9. Preview in browser
npm run dev
# Visit: http://localhost:4500
```

### Batch Processing Example

```bash
# Process all videos in the wellness category

# 1. Discover all
npm run discover-videos

# 2. Generate all thumbnails
npm run generate-thumbnails

# 3. Extract vocabulary for all
npm run extract-vocab

# 4. Translate all in wellness category
npm run generate-translations -- --category=wellness

# 5. Analyze all
npm run analyze-difficulty

# 6. Final check
npm run check-content --category wellness
```

---

## Environment Variables Required

Create a `.env.local` file in the project root:

```env
# OpenAI API Key (for vocabulary extraction, descriptions, translations)
OPENAI_API_KEY=sk-...

# Google Gemini API Key (for difficulty analysis)
GEMINI_API_KEY=...
```

---

## CI/CD Considerations

### ⚠️ **Don't Commit Videos to Git**

Videos are **large binary files** that will bloat your repository. Instead:

1. **Store videos externally:**
   - Cloud storage: AWS S3, Google Cloud Storage, Azure Blob Storage
   - CDN: Cloudflare, Vercel Blob, or similar
   - Media hosting: Vimeo, YouTube (with download enabled)

2. **GitHub Actions Workflow:**
   ```yaml
   # .github/workflows/process-videos.yml
   name: Process Videos
   
   on:
     workflow_dispatch:  # Manual trigger
       inputs:
         video_url:
           description: 'URL of video to process'
           required: true
   
   jobs:
     process:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v3
         
         - name: Download video
           run: |
             mkdir -p public/videos
             wget ${{ github.event.inputs.video_url }} -O public/videos/temp.mp4
         
         - name: Install dependencies
           run: npm ci
         
         - name: Process video
           env:
             OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
             GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
           run: |
             npm run discover-videos
             npm run extract-vocab
             npm run generate-translations
             npm run analyze-difficulty
         
         - name: Upload processed assets
           # Push to your cloud storage or commit metadata only
   ```

3. **Alternative: Local Processing + Git LFS**
   - Use Git LFS for large files (not recommended for many videos)
   - Keep videos local, only commit generated metadata/JSON

4. **Recommended Setup:**
   ```
   /public/videos/           # .gitignore this folder
   /public/videos/vocabulary/   # commit JSON files only
   /public/videos/translations/ # commit JSON files only  
   /public/videos/thumbnails/   # commit JPG files (smaller)
   /data/videos.ts           # commit video metadata
   ```

---

## Quick Reference

| Command | Purpose | Requires API Key |
|---------|---------|------------------|
| `npm run dev` | Start dev server | ❌ |
| `npm run build` | Production build | ❌ |
| `npm run discover-videos` | Scan video directory | ❌ |
| `npm run generate-thumbnails` | Create thumbnails | ❌ (needs ffmpeg) |
| `npm run sanitize-ttml` | Fix br tag spacing | ❌ |
| `npm run clean-auto-subs` | Clean auto-captions | ❌ |
| `npm run generate-titles` | AI-generated titles | ✅ Gemini |
| `npm run extract-vocab` | Extract vocabulary | ✅ Gemini |
| `npm run generate-translations` | Generate translations | ✅ Gemini |
| `npm run generate-descriptions` | Auto-generate descriptions | ✅ Gemini |
| `npm run analyze-difficulty` | Determine difficulty | ✅ Gemini |
| `npm run check-content` | Validate content | ❌ |

---

## Tips

- **Check content before deploying**: Always run `npm run check-content` to ensure all videos have required files
- **Dry run first**: Use `npm run extract-vocab:dry-run` to preview before processing
- **API costs**: AI commands use API calls - be mindful of costs
- **Batch processing**: Process multiple videos by running scripts in sequence
- **Version control**: Only commit metadata/JSON files, not video files
