<#
.SYNOPSIS
  Transfers ZSECURITY ALL COURSE (1-10) and OWASP Top 10 from MEGA into separate,
  isolated Google Drive course folders using rclone, then outputs a JSON manifest
  mapping filenames to Google Drive File IDs for direct import in Elohim Admin Dashboard.

.PREREQUISITES
  1. Install rclone: winget install Rclone.Rclone
  2. Configure MEGA remote named 'elohim_mega': rclone config
  3. Configure Google Drive remote named 'elohim_gdrive': rclone config
#>

param(
  [string]$MegaRemote = "elohim_mega:ALL   CYBERSECURITY  COURSE  Preparation Materials 🤖",
  [string]$DriveRemote = "elohim_gdrive:ELOHIM_ACADEMY_COURSES",
  [string]$ManifestOut = ".\zsecurity_gdrive_manifest.json"
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command rclone -ErrorAction SilentlyContinue)) {
  Write-Error "rclone is not installed. Run: winget install Rclone.Rclone"
  exit 1
}

$CourseSubpaths = @(
  "ZSECURITY  ALL  COURSE/1. Learn Ethical Hacking From Scratch",
  "[UDEMY] CYBERSECURITY COURSES/Udemy - Learn Python & Ethical Hacking From Scratch",
  "ZSECURITY  ALL  COURSE/3. Website Hacking Penetration Testing & Bug Bounty Hunting",
  "ZSECURITY  ALL  COURSE/5. Learn Hacking Using Android From Scratch",
  "ZSECURITY  ALL  COURSE/6. Network Hacking Continued - Intermediate to Advanced",
  "ZSECURITY  ALL  COURSE/8. Learn Social Engineering From Scratch",
  "ZSECURITY  ALL  COURSE/9. Learn Wi-Fi Password Penetration Testing (WEP WPA WPA2)",
  "Web Security and the OWASP Top 10; The Big Picture"
)

$AllManifests = @{}

foreach ($Sub in $CourseSubpaths) {
  $Leaf = Split-Path $Sub -Leaf
  Write-Host "`n=== Migrating Isolated Course Folder: $Leaf ===" -ForegroundColor Cyan
  rclone copy "$MegaRemote/$Sub" "$DriveRemote/$Leaf" --transfers=4 --drive-chunk-size=64M --progress

  Write-Host "Collecting Google Drive File IDs for $Leaf..." -ForegroundColor Yellow
  $JsonRaw = rclone lsjson "$DriveRemote/$Leaf" --recursive --files-only
  $Files = $JsonRaw | ConvertFrom-Json
  $Mapped = $Files | Where-Object { $_.Name -match '\.(mp4|mkv|webm|mov|pdf)$' } | ForEach-Object {
    [PSCustomObject]@{
      name = $_.Name
      id   = $_.ID
      path = $_.Path
    }
  }
  $AllManifests[$Leaf] = $Mapped
}

$AllManifests | ConvertTo-Json -Depth 6 | Out-File -FilePath $ManifestOut -Encoding utf8
Write-Host "`nDone! Paste per-course JSON arrays from $ManifestOut into Elohim Admin -> Drive & MEGA Engine -> Google Drive Stream Binder." -ForegroundColor Green
