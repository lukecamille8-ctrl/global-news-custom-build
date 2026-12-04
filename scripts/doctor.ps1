# Read-only environment inspection for Windows PowerShell.
# Does not install, modify, delete, or deploy anything.
$ErrorActionPreference = 'Continue'

Write-Host "`n=== OPERATING SYSTEM ==="
Get-CimInstance Win32_OperatingSystem | Select-Object Caption, Version, OSArchitecture, LastBootUpTime | Format-List

Write-Host "=== POWERSHELL ==="
$PSVersionTable | Select-Object PSVersion, PSEdition, Platform | Format-List

Write-Host "=== COMPUTER ==="
Get-CimInstance Win32_ComputerSystem | Select-Object Manufacturer, Model,
  @{Name='RAM_GB';Expression={[math]::Round($_.TotalPhysicalMemory / 1GB, 1)}} | Format-List

Write-Host "=== C DRIVE ==="
Get-Volume -DriveLetter C -ErrorAction SilentlyContinue |
  Select-Object DriveLetter, FileSystem, @{Name='Size_GB';Expression={[math]::Round($_.Size / 1GB, 1)}},
    @{Name='Free_GB';Expression={[math]::Round($_.SizeRemaining / 1GB, 1)}} | Format-List

function Show-CommandVersion([string]$Name, [string]$VersionArgs = '--version') {
  $cmd = Get-Command $Name -ErrorAction SilentlyContinue
  if ($null -eq $cmd) {
    Write-Host ("{0}: NOT FOUND" -f $Name)
    return
  }
  Write-Host ("{0}: {1}" -f $Name, $cmd.Source)
  try { & $Name $VersionArgs 2>&1 | Select-Object -First 3 } catch { Write-Host $_ }
}

Write-Host "=== DEVELOPMENT TOOLS ==="
Show-CommandVersion 'node' '--version'
Show-CommandVersion 'npm' '--version'
Show-CommandVersion 'git' '--version'
Show-CommandVersion 'docker' '--version'
Show-CommandVersion 'code' '--version'
Show-CommandVersion 'cursor' '--version'

Write-Host "=== DOCKER COMPOSE ==="
if (Get-Command docker -ErrorAction SilentlyContinue) {
  try { docker compose version 2>&1 | Select-Object -First 3 } catch { Write-Host $_ }
  try { docker info --format 'Docker daemon: {{.ServerVersion}}; OS: {{.OperatingSystem}}' 2>&1 | Select-Object -First 3 } catch { Write-Host $_ }
} else { Write-Host 'Docker CLI: NOT FOUND' }

Write-Host "=== WSL ==="
if (Get-Command wsl -ErrorAction SilentlyContinue) {
  try { wsl --status 2>&1 | Select-Object -First 8 } catch { Write-Host $_ }
} else { Write-Host 'WSL: NOT FOUND' }

Write-Host "`n=== END OF READ-ONLY DIAGNOSTIC ==="
Write-Host 'Review this output before installing or changing anything.'
