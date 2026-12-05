$ErrorActionPreference='Stop'
$projectDir=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$pidFile=Join-Path $projectDir 'runtime\studio.pid'
if (-not (Test-Path $pidFile)){return}
$serviceId=[int](Get-Content -LiteralPath $pidFile -Raw)
$service=Get-CimInstance Win32_Process -Filter "ProcessId=$serviceId"
$projectPython=Join-Path $projectDir '.venv\Scripts\python.exe'
if ($service -and $service.ExecutablePath -eq $projectPython -and $service.CommandLine -match 'studio\.server'){
    try {
        $baseUrl='http://127.0.0.1:18660'
        $key=(Invoke-RestMethod "$baseUrl/api/pair" -TimeoutSec 2).key
        Invoke-RestMethod "$baseUrl/api/control" -Method Post -Headers @{'X-Studio-Key'=$key} -ContentType 'application/json' -Body '{"action":"stop"}' -TimeoutSec 2 | Out-Null
    } catch { Write-Verbose $_ }
    # The venv launcher on Windows starts a child interpreter. Stop that process tree only.
    & taskkill.exe /PID $serviceId /T /F
    if ($LASTEXITCODE -ne 0){exit $LASTEXITCODE}
}
Remove-Item -LiteralPath $pidFile
