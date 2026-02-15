Write-Host "Creating Virtual Environment..."
python -m venv venv
if (-not $?) { Write-Error "Failed to create venv"; exit 1 }

Write-Host "Installing dependencies..."
.\venv\Scripts\pip install -r requirements.txt
if (-not $?) { Write-Error "Failed to install dependencies"; exit 1 }

Write-Host "Initializing Prisma..."
.\venv\Scripts\prisma init
if (-not $?) { Write-Error "Failed to init prisma"; exit 1 }

Write-Host "Setup Complete!"
