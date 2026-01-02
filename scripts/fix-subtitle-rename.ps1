# Fix Subtitle Renaming
# Run this script to rename subtitle files after videos have been renamed

param(
    [string]$Category = "engineering",
    [string]$Path = ".",
    [switch]$DryRun = $false
)

Write-Host "`n🔄 LingoLens Subtitle Batch Rename" -ForegroundColor Blue
Write-Host "Category: $Category" -ForegroundColor Cyan
Write-Host "Path: $Path`n" -ForegroundColor Cyan

# Get all TTML files that still have the old naming pattern (starting with numbers)
$ttmlFiles = Get-ChildItem -Path $Path -Filter "*.ttml" | Where-Object { $_.Name -match '^\d+\s*-' } | Sort-Object Name

$count = 0
$renamed = 0

foreach ($file in $ttmlFiles) {
    # Extract the leading number (e.g., "001" from "001 - Why doesn't...")
    if ($file.Name -match '^(\d+)\s*-') {
        $number = $matches[1]
        
        # New filename
        $newName = "video-$Category-$number.ttml"
        
        $count++
        
        if ($DryRun) {
            Write-Host "[$count] Would rename:" -ForegroundColor Yellow
            Write-Host "  $($file.Name)" -ForegroundColor Gray
            Write-Host "  -> $newName" -ForegroundColor Green
        } else {
            Rename-Item -Path (Join-Path $Path $file.Name) -NewName $newName
            Write-Host "[$count] ✓ Renamed: $newName" -ForegroundColor Green
            $renamed++
        }
        Write-Host ""
    }
}

Write-Host "`n📊 Summary" -ForegroundColor Blue
if ($DryRun) {
    Write-Host "Dry run completed. Found $count subtitle files." -ForegroundColor Cyan
    Write-Host "Run without -DryRun flag to perform actual rename.`n" -ForegroundColor Yellow
} else {
    Write-Host "✅ Renamed $renamed subtitle files.`n" -ForegroundColor Green
}
