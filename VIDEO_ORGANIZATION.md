# Video Organization Guide

## Folder Structure

Create this structure in your project:

```
c:\dreamcentre\LingoLens\
└── public\
    └── videos\
        ├── technology\
        │   ├── video-tech-001.mp4
        │   ├── video-tech-001.ttml
        │   ├── video-tech-002.mp4
        │   └── video-tech-002.ttml
        ├── business\
        │   ├── video-biz-001.mp4
        │   └── video-biz-001.ttml
        ├── culture\
        ├── food\
        ├── education\
        ├── travel\
        ├── art\
        └── wellness\
```

## Naming Convention

**Videos**: `video-{category-code}-{number}.mp4`
**Subtitles**: `video-{category-code}-{number}.ttml`

Examples:
- `video-tech-001.mp4` + `video-tech-001.ttml` (Technology)
- `video-biz-005.mp4` + `video-biz-005.ttml` (Business)
- `video-food-012.mp4` + `video-food-012.ttml` (Food)

## Category Codes

- `tech` = 科技 (Technology)
- `biz` = 商业 (Business)
- `culture` = 文化 (Culture)
- `food` = 美食与烹饪 (Food & Culinary)
- `edu` = 教育 (Education)
- `travel` = 旅游与探险 (Travel)
- `art` = 艺术与设计 (Art & Design)
- `wellness` = 健康 (Wellness)

## When to Add Videos

**Option 1: Start with samples (Recommended)**
- Add 2-3 videos per category now (16-24 total)
- Test the app works
- Add remaining videos later

**Option 2: Add all at once**
- Add all 100 videos when I tell you the structure is ready
- I'll create a script to scan and generate the metadata

## Metadata File

I'll create a `data/videos.json` that looks like this:

```json
[
  {
    "id": "tech-001",
    "title": "Future of AI",
    "category": "technology",
    "videoFile": "technology/video-tech-001.mp4",
    "subtitleFile": "technology/video-tech-001.ttml",
    "duration": 600,
    "difficulty": "intermediate"
  }
]
```

You can either:
1. Let me auto-generate this by scanning the folders
2. Manually create it with proper titles

**I recommend**: Start with 3-5 sample videos now so we can test everything!
