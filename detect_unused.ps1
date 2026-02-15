$uipath = "src\components\ui"
if (!(Test-Path $uipath)) { 
    Write-Host "Path $uipath not found in $(Get-Location)"
    exit 
}

$components = Get-ChildItem -Path $uipath -Filter *.tsx
$allfiles = Get-ChildItem -Path "src" -Recurse -Include *.tsx, *.ts, *.js, *.jsx

if ($components.Count -eq 0) {
    Write-Host "No components found in $uipath"
    exit
}

Write-Host "Checking $($components.Count) components against $($allfiles.Count) files..."

$unused = @()

foreach ($comp in $components) {
    $name = $comp.BaseName
    $pattern = "[\\/]$([regex]::Escape($name))['""]"
    
    # SimpleMatch $false ensures we use regex
    $matches = $allfiles | Select-String -Pattern $pattern -SimpleMatch:$false
    
    $isUsed = $false
    foreach ($m in $matches) {
        if ($m.Path -ne $comp.FullName) {
            $isUsed = $true
            break
        }
    }
    
    if (-not $isUsed) {
        $unused += $name
    }
}

Write-Host "`nUnused UI Components:"
if ($unused.Count -eq 0) {
    Write-Host "None"
} else {
    foreach ($u in $unused) {
        Write-Host "- $u"
    }
}
