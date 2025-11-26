param(
  [string]$RemoteUrl = '',
  [string]$Message = 'Prepare for Vercel deployment',
  [switch]$UseGhCli
)

# Simple helper to push this repo to a remote Git host
# Usage examples:
# .\scripts\push-to-github.ps1 -RemoteUrl 'https://github.com/you/repo.git' -Message 'Initial commit'
# or using GH CLI to create the repo first:
# .\scripts\push-to-github.ps1 -UseGhCli

function ExitWith($code, $msg) {
  Write-Host $msg -ForegroundColor Red
  exit $code
}

# Check for git
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  ExitWith 1 "Git is not installed or not found in PATH. Install Git and try again."
}

Push-Location -Path (Split-Path -Parent $MyInvocation.MyCommand.Definition)
Set-Location -Path (Resolve-Path "..")

# Optionally create repo with gh CLI
if ($UseGhCli) {
  if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    ExitWith 2 "gh CLI not found. Install GitHub CLI or run without -UseGhCli and provide -RemoteUrl instead."
  }
  Write-Host "Creating new GitHub repo using gh..." -ForegroundColor Cyan
  $repoName = Read-Host "Enter a repository name (e.g. nayas-luxe-appointments)"
  gh repo create $repoName --public --source=. --remote=origin --push
  if ($LASTEXITCODE -ne 0) { ExitWith 3 "gh repo creation failed." }
  Write-Host "Repository created and pushed via gh." -ForegroundColor Green
  Pop-Location
  exit 0
}

# Initialize git if necessary
if (-not (Test-Path .git)) {
  Write-Host "Initializing git repository..." -ForegroundColor Cyan
  git init
}

# Add all files and commit
Write-Host "Adding files and committing..." -ForegroundColor Cyan
git add -A
# If there are no staged changes, skip commit
$changes = git status --porcelain
if (-not [string]::IsNullOrWhiteSpace($changes)) {
  git commit -m "$Message"
} else {
  Write-Host "No changes to commit." -ForegroundColor Yellow
}

# If remote not provided, ask the user
if (-not $RemoteUrl) {
  $RemoteUrl = Read-Host "Enter the remote URL (HTTPS) to push to (e.g. https://github.com/you/repo.git)"
}

if (-not $RemoteUrl) { ExitWith 4 "Remote URL not provided. Aborting." }

# Add remote if not present
$existingRemote = git remote get-url origin 2>$null
if (-not $existingRemote) {
  git remote add origin $RemoteUrl
} else {
  Write-Host "Remote origin already set to $existingRemote" -ForegroundColor Yellow
}

# Ensure branch name is main
git branch -M main

Write-Host "Pushing to origin main..." -ForegroundColor Cyan
git push -u origin main
if ($LASTEXITCODE -ne 0) {
  ExitWith 5 "Git push failed. Check your credentials or remote URL and try again." 
}

Write-Host "Push successful." -ForegroundColor Green
Pop-Location
