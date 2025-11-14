# PowerShell helper to initialize a git repo and push to a remote GitHub repo.
# Usage: Open PowerShell in the repository root and run: .\publish_to_github.ps1 -RemoteUrl "https://github.com/USER/REPO.git"
param(
  [Parameter(Mandatory=$true)]
  [string]$RemoteUrl,

  [string]$Branch = 'main'
)

Write-Host "Preparing to push repository to: $RemoteUrl" -ForegroundColor Cyan

# Ensure git is available
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Write-Error "Git is not installed or not in PATH. Install Git first: https://git-scm.com/downloads"
  exit 1
}

# Initialize git if needed
if (-not (Test-Path .git)) {
  git init
  git checkout -b $Branch
  Write-Host "Initialized a new git repository and switched to branch $Branch"
} else {
  Write-Host ".git already exists — using existing repository." -ForegroundColor Yellow
}

# Add remote if missing or update
$existing = git remote get-url origin 2>$null
if ($LASTEXITCODE -eq 0) {
  Write-Host "Existing origin remote detected: $existing" -ForegroundColor Yellow
  Write-Host "Updating origin to $RemoteUrl"
  git remote set-url origin $RemoteUrl
} else {
  git remote add origin $RemoteUrl
  Write-Host "Added origin -> $RemoteUrl"
}

# Create a first commit if no commits exist
$hasCommits = git rev-parse --verify HEAD 2>$null
if ($LASTEXITCODE -ne 0) {
  git add -A
  git commit -m "chore: initial import of portfolio project"
  Write-Host "Created initial commit"
} else {
  Write-Host "Repository already has commits. Skipping initial commit." -ForegroundColor Yellow
}

Write-Host "Now pushing to remote (you may be asked for credentials)." -ForegroundColor Cyan
Write-Host "If you prefer SSH, set RemoteUrl to git@github.com:USER/REPO.git" -ForegroundColor Cyan

# Push to remote
git push -u origin $Branch

if ($LASTEXITCODE -eq 0) {
  Write-Host "Push successful." -ForegroundColor Green
} else {
  Write-Error "Push failed. If using HTTPS and 2FA enabled, create a Personal Access Token (PAT) and use it as your password, or use SSH." 
}
