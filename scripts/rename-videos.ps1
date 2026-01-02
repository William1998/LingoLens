# Batch Rename Engineering Videos
# Usage: Run this script in the engineering folder
# Example: .\rename-videos.ps1

param(
    [string]$Category = "engineering",
    [string]$Path = ".",
    [switch]$DryRun = $false
)

Write-Host "`n🔄 LingoLens Video Batch Rename" -ForegroundColor Blue
Write-Host "Category: $Category" -ForegroundColor Cyan
Write-Host "Path: $Path`n" -ForegroundColor Cyan

# Get all MP4 files sorted by the number prefix
$mp4Files = Get-ChildItem -Path $Path -Filter "*.mp4" | Sort-Object Name

$count = 0
$renamed = 0

foreach ($file in $mp4Files) {
    # Extract the leading number (e.g., "001" from "001 - Why doesn't...")
    if ($file.Name -match '^(\d+)\s*-') {
        $number = $matches[1]
        
        # New filenames
        $newVideoName = "video-$Category-$number.mp4"
        $newSubtitleName = "video-$Category-$number.ttml"
        
        # Old subtitle filename (same prefix, different extension)
        $oldSubtitleName = $file.Name -replace '\.mp4$', '.ttml'
        
        $count++
        
        if ($DryRun) {
            Write-Host "[$count] Would rename:" -ForegroundColor Yellow
            Write-Host "  Video:    $($file.Name) -> $newVideoName" -ForegroundColor Gray
            Write-Host "  Subtitle: $oldSubtitleName -> $newSubtitleName" -ForegroundColor Gray
        } else {
            # Rename video file
            if (Test-Path (Join-Path $Path $file.Name)) {
                Rename-Item -Path (Join-Path $Path $file.Name) -NewName $newVideoName
                Write-Host "[$count] ✓ Renamed: $newVideoName" -ForegroundColor Green
                $renamed++
            }
            
            # Rename subtitle file if it exists
            $subtitlePath = Join-Path $Path $oldSubtitleName
            if (Test-Path $subtitlePath) {
                Rename-Item -Path $subtitlePath -NewName $newSubtitleName
                Write-Host "     ✓ Renamed: $newSubtitleName" -ForegroundColor Green
            } else {
                Write-Host "     ⚠ Warning: No subtitle file found for $oldSubtitleName" -ForegroundColor Yellow
            }
        }
        Write-Host ""
    }
}

Write-Host "`n📊 Summary" -ForegroundColor Blue
if ($DryRun) {
    Write-Host "Dry run completed. Found $count video files." -ForegroundColor Cyan
    Write-Host "Run without -DryRun flag to perform actual rename.`n" -ForegroundColor Yellow
} else {
    Write-Host "✅ Renamed $renamed video files.`n" -ForegroundColor Green
}
