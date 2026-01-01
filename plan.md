LingoLens - Vocabulary Extraction Implementation Plan (Updated)
Overview
Build AI-powered vocabulary extraction from a pre-stored library of 100 English videos for beginner-intermediate learners, optimized for mainland China access.

User Requirements Summary
✅ Pre-stored Video Library: 100 videos + subtitles on backend, no upload feature
✅ Target Audience: Beginner to intermediate English learners
✅ China Priority: All services must be accessible from mainland China
✅ Budget: Free tier preferred for MVP, willing to pay if costs are reasonable
✅ Subtitle Strategy: User-provided SRT files, with AI fallback for missing subtitles

New Features
Feature 1: Synchronized Sentence Highlighting
When user clicks a vocabulary timestamp (e.g., 01:20):

Video jumps to 01:20
Right panel scrolls to the sentence at 01:20
Curated words/phrases in that sentence are highlighted
Visual indicator shows "current sentence"
Feature 2: Playback Speed Control
Toggle between 0.5x (slow for learning) and 2x (fast review)
Persistent per-video preference
Quick access in video controls
Architecture: Phased Approach
Phase 1: Client-Side MVP (Week 1-2)
✅ Start here - faster development, no backend needed

Videos served from static hosting
AI calls from browser (API keys in environment variables)
Results cached in localStorage
Phase 2: Migrate to API Routes (Week 3-4)
✅ Then migrate for production

Secure API keys on server
Pre-process all 100 videos
Store vocabulary in database
Better performance and security
AI Provider Comparison (Latest Models - 2025)
IMPORTANT

China Accessibility: OpenAI and Google services are blocked in China. Claude (Anthropic) is accessible but may require proxying.

Option 1: OpenAI GPT-4o (Latest, Dec 2024) ⚠️
Cost: ~$0.005-0.01 per video
Quality: Excellent vocabulary extraction
China Access: ❌ BLOCKED - OpenAI API is blocked in China
Workaround: Use proxy/VPN on server-side only

model: "gpt-4o" // Not "gpt-4-turbo" (outdated)
Option 2: Claude 4.5 Haiku (Latest, Oct 2025) ⭐ RECOMMENDED
Cost: ~$0.0003 per video (~300 videos per $1)
Quality: Best price/performance ratio
China Access: ✅ Mostly accessible (may need server-side proxying)
Speed: Very fast (~1-2 seconds per request)

model: "claude-3-5-haiku-20241022" // Not "claude-3-haiku"
NOTE

You were right - Claude 4.5 Haiku (not 3) is the latest and cheapest option!

Option 3: DeepSeek (Chinese AI) ⭐ BEST FOR CHINA
Cost: $0.0001 per video (10x cheaper than Claude!)
Quality: Comparable to GPT-4 for Chinese/English tasks
China Access: ✅ Fully accessible - based in China
API: Compatible with OpenAI SDK

// Drop-in replacement for OpenAI
const client = new OpenAI({
  baseURL: 'https://api.deepseek.com',
  apiKey: process.env.DEEPSEEK_API_KEY
})
Option 4: Gemini Pro (Free Tier) ⚠️
Cost: FREE (60 requests/min)
Quality: Good for basic extraction
China Access: ❌ BLOCKED - Google services blocked in China
Not suitable for China deployment

CAUTION

Gemini does NOT work in mainland China - Google APIs are blocked by the Great Firewall.

Recommended AI Stack for China
MVP: DeepSeek API (cheap, China-native)
Production: Claude 4.5 Haiku via server-side proxy
Alternative: Self-hosted LLM (Qwen, Baichuan) on Alibaba Cloud

Storage Options Comparison
Option 1: Your NAS (Self-Hosted) ⭐ RECOMMENDED FOR CHINA
Pros:

✅ Full control over data
✅ No monthly fees
✅ No China firewall issues
✅ Fast local access
✅ Privacy
Cons:

❌ Requires static IP or DDNS
❌ Upload bandwidth dependent on home internet
❌ Need to handle CDN for global users
Best for: China-based users with good NAS setup

Setup:

NAS (Synology/QNAP)
  ↓
Expose via Tailscale/Cloudflare Tunnel (secure)
  ↓
Next.js reads from https://your-nas-domain.com/videos/
Option 2: Cloudflare R2 ⭐ RECOMMENDED FOR GLOBAL+CHINA
Cost: $0.015/GB/month storage, $0 egress (huge savings)
China Access: ✅ Good - Cloudflare has China CDN partnerships
Free Tier: 10GB storage, unlimited egress
S3-Compatible: Easy migration from AWS

npm install @cloudflare/workers-types
# Use S3 SDK with R2 endpoint
Pros:

✅ Zero bandwidth costs
✅ Works well in China (via Cloudflare CDN)
✅ Simple API
✅ Fast globally
Cons:

❌ Still needs payment method after free tier
Option 3: AWS S3 (China Regions) ⚠️
Cost: $0.023/GB/month + $0.09/GB egress (expensive!)
China Access: ✅ Excellent - AWS has China regions (Beijing, Ningxia)
Setup: Requires Chinese business license (complex)

Pros:

✅ Best China performance (local regions)
✅ Enterprise-grade reliability
Cons:

❌ Expensive egress fees
❌ Complex China setup
❌ Requires ICP license for China hosting
Option 4: Alibaba Cloud OSS (Aliyun) ⭐ BEST FOR CHINA-ONLY
Cost: $0.02/GB/month, $0.08/GB egress
China Access: ✅ Perfect - Native Chinese cloud
Setup: Easy for Chinese users

Pros:

✅ Best China performance
✅ Chinese interface and support
✅ No firewall issues
Cons:

❌ Poor international performance
❌ Requires Chinese phone number
Option 5: Azure Blob Storage (China)
Cost: $0.018/GB/month + $0.087/GB egress
China Access: ✅ Good - Azure China (21Vianet)
Setup: Similar complexity to AWS China

Option 6: OneDrive / Google Drive ❌ NOT RECOMMENDED
China Access:

OneDrive: ⚠️ Intermittent blocking
Google Drive: ❌ Completely blocked
Cons:

Not designed for video streaming
Poor API for programmatic access
Unreliable in China
Storage Recommendation Matrix
Use Case	Recommended	Backup Option
China-Only Users	Alibaba Cloud OSS	Your NAS + Cloudflare Tunnel
Global + China	Cloudflare R2	AWS S3 (multi-region)
Budget MVP	Your NAS	Cloudflare R2 (free tier)
Best Performance	NAS (local) + R2 (CDN)	Alibaba OSS
Revised Architecture
Client-Side MVP (Phase 1)
Your NAS / Cloudflare R2
  ├── videos/
  │   ├── video-001.mp4
  │   ├── video-001.srt
  │   ├── video-002.mp4
  │   └── video-002.srt
  └── metadata/
      └── video-list.json  // List of all 100 videos
Next.js App (Client-Side)
  ↓
Fetch video-list.json
  ↓
User selects video
  ↓
Load video.mp4 + subtitles.srt
  ↓
Parse subtitles → Call DeepSeek/Claude API
  ↓
Cache result in localStorage
  ↓
Display vocab panel + highlighted sentences
Server-Side Migration (Phase 2)
Pre-processing (One-time):
  ↓
Process all 100 videos with AI
  ↓
Store in Database (SQLite/PostgreSQL)
  ↓
No API calls at runtime (instant loading!)
Runtime:
  ↓
User requests video → Fetch pre-processed vocab
  ↓
Display instantly (no waiting)
Subtitle Generation Strategy
User-Provided (Primary)
You upload 100 .srt files with videos

AI Fallback (If Missing)
Use OpenAI Whisper to generate subtitles:

Option 1: OpenAI Whisper API (Blocked in China)

$0.006 per minute of audio
Excellent accuracy
❌ Blocked in China - server-side only
Option 2: Faster-Whisper (Self-Hosted) ⭐ RECOMMENDED

Free and open-source
Run on your NAS or Alibaba Cloud
✅ Works in China
Medium accuracy (90%+)
# Install on your server/NAS
pip install faster-whisper
# Generate subtitles
faster-whisper video.mp4 --model medium --output_format srt
Option 3: DeepL Whisper (Chinese Alternative)

TencentCloud or Alibaba Cloud speech-to-text
~$0.002 per minute
✅ China-accessible
Target Learners: Beginner to Intermediate
Vocabulary Extraction Strategy
Beginner Focus (A2-B1):

Common phrasal verbs (give up, look forward to)
High-frequency collocations (make a decision, take a shower)
Simple idioms (piece of cake, break the ice)
Intermediate Focus (B1-B2):

Academic vocabulary (analyze, significant, furthermore)
Business English (stakeholder, leverage, synergy)
Nuanced expressions (bear in mind, come to terms with)
AI Prompt Tuning:

const prompt = `
Extract 8-10 vocabulary items suitable for beginner-intermediate learners:
- Prioritize: phrasal verbs, idioms, collocations
- Avoid: overly academic words, rare vocabulary
- Include: practical, conversational English
- Target level: CEFR A2-B2
`
Advanced Users?
This app can satisfy advanced users if you:

Add difficulty filter (beginner/intermediate/advanced)
Include etymology and usage notes
Provide example sentences from multiple contexts
Add spaced repetition integration (Anki export)
Implementation Phases (Revised)
Phase 1: Core Video Library (Week 1) 🎯 START HERE
 Set up video storage (NAS or Cloudflare R2)
 Create video-list.json metadata file
 Build video selector UI (list of 100 videos)
 Implement video player with HTML5
 Parse and display SRT subtitles
Phase 2: AI Vocabulary Extraction (Week 1-2)
 Set up DeepSeek or Claude API (client-side)
 Parse subtitles into segments
 Extract vocabulary with AI
 Map words back to timestamps
 Cache results in localStorage
Phase 3: New Features (Week 2)
 Sentence Highlighting:
Scroll to sentence on timestamp click
Highlight curated words in sentence
Visual "current sentence" indicator
 Playback Speed Control:
0.5x (slow for learning)
1x (normal)
1.5x (slightly faster)
2x (fast review)
Persist preference per video
Phase 4: Subtitle Generation Fallback (Week 2-3)
 Set up Faster-Whisper on server/NAS
 Auto-generate subtitles for videos without .srt
 Store generated subtitles
 Manual review/editing interface (optional)
Phase 5: Migration to Server-Side (Week 3-4)
 Create Next.js API routes
 Pre-process all 100 videos
 Set up database (SQLite or PostgreSQL)
 Remove client-side API calls
 Instant vocabulary loading
Deployment Strategy (China-Focused)
IMPORTANT

For mainland China users, you MUST use China-accessible infrastructure.

Option 1: Vercel (Global) + China CDN ⚠️
Pros: Easy deployment
Cons: Vercel is slow/blocked in China
Solution: Use Vercel + Cloudflare CDN in front

Option 2: Alibaba Cloud (China-Native) ⭐ RECOMMENDED
Pros:

✅ Fast in China
✅ All services work
✅ Chinese support
Cons:

❌ Requires ICP filing (2-4 weeks)
❌ Slower for international users
Option 3: Hybrid (Best of Both)
Alibaba Cloud (China users)
  ↓
DNS geolocation routing
  ↓
Vercel/Cloudflare (International users)
Option 4: Self-Host on Your NAS ⭐ MVP SOLUTION
Perfect for MVP:

Expose via Cloudflare Tunnel (no port forwarding)
Free SSL certificate
Works globally
No ICP filing needed
# Install Cloudflare Tunnel (free)
cloudflared tunnel create lingolens
cloudflared tunnel route dns lingolens lingolens.yourdomain.com
cloudflared tunnel run lingolens
Cost Estimate (100 Videos)
AI Processing (One-time)
DeepSeek: 100 videos × $0.0001 = $0.01 💚
Claude 4.5: 100 videos × $0.0003 = $0.03 💚
GPT-4o: 100 videos × $0.01 = $1.00 💛
Storage (Monthly)
NAS: $0 (you already have it) 💚
R2 Free Tier: 10GB = $0 💚
R2 Paid: 100GB = $1.50/month 💚
Alibaba OSS: 100GB = $2/month + $8/100GB egress 💛
Subtitle Generation (If needed)
Faster-Whisper: FREE (self-hosted) 💚
OpenAI Whisper: 100 videos × 10 min × $0.006 = $6 💛
Total MVP Cost
Free Tier Route: $0.01 (DeepSeek) + $0 (NAS/R2 free) = ~$0 ✨
Paid Route: $0.03 (Claude) + $1.50 (R2) = ~$1.50/month ✨

Recommended MVP Stack
For Fastest China-Accessible MVP:

Frontend: Next.js (client-side rendering)
Storage: Your NAS + Cloudflare Tunnel
AI: DeepSeek API ($0.0001/video)
Subtitles: User-provided .srt files
Fallback: Faster-Whisper (self-hosted)
Deployment: NAS + Cloudflare Tunnel (free)
Database: localStorage → SQLite later
Total Cost: ~$0.01 for processing + $0 hosting = Free MVP! 🎉

Next Steps
✅ Confirm AI provider: DeepSeek (cheap) or Claude 4.5 (quality)?
✅ Confirm storage: NAS (free) or Cloudflare R2 (reliable)?
✅ Subtitle coverage: How many of 100 videos already have .srt?
✅ Domain setup: Do you need help with Cloudflare Tunnel?
🛠️ Start Phase 1: Build video library selector?


English learning app with video analysis and playback control
Generated diagram
This solution leverages Google Cloud's AI capabilities to create an interactive English learning application. By combining speech-to-text transcription, natural language processing, and video analysis, the app can provide a rich learning experience. The architecture is designed to process video content, extract meaningful linguistic information, and present it to the user in a controlled and interactive manner.

Here's a list of step-by-step guide to solve the problem:

Upload video content to Cloud Storage: Store the video files for the English learning app in a Cloud Storage bucket.
Process video with Video AI: Use Video AI to analyze the video content. While Video AI is primarily for content analysis, it can help in understanding video structure or scenes, which might be useful for segmenting the video for better transcription.
Transcribe audio with Speech-to-Text: Extract the audio track from the video and use Speech-to-Text to transcribe the spoken words into text, including timestamps for each word.
Extract keywords and phrases with Natural Language AI: Apply Natural Language AI to the transcribed text to identify and highlight key words and phrases. This can involve entity extraction, part-of-speech tagging, or custom classification.
Store transcribed text and extracted insights: Store the transcribed text, including timestamps, and the extracted keywords/phrases in a suitable database or back in Cloud Storage for quick retrieval.
Develop the application backend on Compute Engine or Google Kubernetes Engine: Host the application logic on either Compute Engine virtual machines or a Google Kubernetes Engine cluster for scalability and management of the application. This backend will handle user requests, video playback control, and serve the relevant text and highlights based on the video's timestamp.
Utilize Network Service Tiers: Configure appropriate Network Service Tiers to ensure efficient and cost-effective delivery of video content and application data to users.
Manage resources with Cloud Console: Use the Cloud Console for monitoring, managing, and deploying all the Google Cloud resources used in the solution.
Insightful questions to help the user clarify their requirements and refine the solution:

What is the expected volume of video content and concurrent users for the application?
Are there specific types of keywords or phrases that should be prioritized for highlighting (e.g., vocabulary, idioms, grammatical structures)?
How precise do the timestamps need to be for showing sentences at specific points in the video?
Will the application need to support multiple languages beyond English in the future?
What kind of user interface is envisioned for controlling playback speed and navigating through the video?