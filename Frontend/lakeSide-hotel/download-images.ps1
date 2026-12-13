<#
.SYNOPSIS
    Downloads all verified onlineUrl images listed in src/data/roomImages.js into public/images/
    and keeps each downloaded JPG under ~300 KB (resized to max width 1200px when needed).
#>
$ErrorActionPreference = "Stop"

$frontendRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$publicDir = Join-Path $frontendRoot "public"
$roomImagesPath = Join-Path $frontendRoot "src\data\roomImages.js"

if (-not (Test-Path $roomImagesPath)) {
    throw "Could not find $roomImagesPath"
}

$tempMjs = Join-Path $env:TEMP ("extract-room-images-" + [guid]::NewGuid().ToString() + ".mjs")
@'
import { pathToFileURL } from "node:url";
const mod = await import(pathToFileURL(process.argv[2]).href);
const items = [];
const seenLocalPaths = new Set();
const pushEntry = (img) => {
  if (!img?.onlineUrl || !img?.localPath) return;
  if (seenLocalPaths.has(img.localPath)) return;
  seenLocalPaths.add(img.localPath);
  items.push({ url: img.onlineUrl, localPath: img.localPath });
};

pushEntry(mod.HOTEL_HERO_IMAGE);
for (const img of mod.HOTEL_GALLERY_IMAGES || []) {
  pushEntry(img);
}
for (const group of Object.values(mod.roomImagesByName || {})) {
  for (const img of group || []) pushEntry(img);
}
for (const group of Object.values(mod.roomImagesByType || {})) {
  for (const img of group || []) pushEntry(img);
}
for (const room of mod.ROOM_CATALOG_DATA || []) {
  for (const img of room.images || []) pushEntry(img);
}
console.log(JSON.stringify(items));
'@ | Set-Content -Path $tempMjs -Encoding UTF8

try {
    $json = node $tempMjs $roomImagesPath
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to read $roomImagesPath with Node."
    }
    $entries = $json | ConvertFrom-Json
}
finally {
    Remove-Item -Path $tempMjs -Force -ErrorAction SilentlyContinue
}

if (-not $entries -or $entries.Count -eq 0) {
    Write-Host "No onlineUrl entries are filled in src/data/roomImages.js yet." -ForegroundColor Yellow
    Write-Host "Paste your verified Unsplash/Pexels URLs into src/data/roomImages.js and re-run .\download-images.ps1."
    exit 0
}

Add-Type -AssemblyName System.Drawing

function Compress-JpegIfNeeded {
    param(
        [string]$FilePath,
        [int]$MaxBytes = 307200,
        [int]$MaxWidth = 1200
    )
    $fileInfo = Get-Item $FilePath
    if ($fileInfo.Length -le $MaxBytes) {
        return
    }
    $tempPath = "$FilePath.tmp.jpg"
    $img = [System.Drawing.Image]::FromFile($FilePath)
    try {
        $newWidth = [Math]::Min($img.Width, $MaxWidth)
        $newHeight = [int][Math]::Round($img.Height * ($newWidth / [double]$img.Width))
        $bmp = New-Object System.Drawing.Bitmap($newWidth, $newHeight)
        try {
            $g = [System.Drawing.Graphics]::FromImage($bmp)
            $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $g.DrawImage($img, 0, 0, $newWidth, $newHeight)
            $g.Dispose()

            $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
                Where-Object { $_.MimeType -eq "image/jpeg" }
            $quality = 80L
            do {
                $encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
                $encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
                    [System.Drawing.Imaging.Encoder]::Quality, $quality)
                $bmp.Save($tempPath, $codec, $encParams)
                $encParams.Dispose()
                $quality -= 10L
            } while ((Get-Item $tempPath).Length -gt $MaxBytes -and $quality -ge 40L)
        }
        finally {
            $bmp.Dispose()
        }
    }
    finally {
        $img.Dispose()
    }
    Move-Item -Path $tempPath -Destination $FilePath -Force
}

$downloaded = 0
foreach ($entry in $entries) {
    $relativePath = $entry.localPath.TrimStart("/").Replace("/", "\")
    $targetPath = Join-Path $publicDir $relativePath
    $targetDir = Split-Path -Parent $targetPath
    if (-not (Test-Path $targetDir)) {
        New-Item -ItemType Directory -Force -Path $targetDir | Out-Null
    }
    Write-Host "Downloading $($entry.url) -> $relativePath"
    Invoke-WebRequest -Uri $entry.url -OutFile $targetPath -TimeoutSec 30
    Compress-JpegIfNeeded -FilePath $targetPath
    $kb = [Math]::Round((Get-Item $targetPath).Length / 1KB, 1)
    Write-Host "  Saved ($kb KB)" -ForegroundColor Green
    $downloaded++
}

Write-Host "`nDone! Downloaded and verified $downloaded image(s)." -ForegroundColor Cyan
