param([switch]$Upstream, [switch]$NoBrowser, [switch]$Badminton, [switch]$Tickets, [switch]$Workroom)
$ErrorActionPreference = 'Stop'
$projectDir = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$pythonExe = Join-Path $projectDir '.venv\Scripts\python.exe'
$env:PYTHONUTF8='1'
$env:PYTHONNOUSERSITE='1'
$env:UV_CACHE_DIR = Join-Path $projectDir 'runtime\cache\uv'
$env:UV_PYTHON_INSTALL_DIR = Join-Path $projectDir 'runtime\python'
$env:TEMP = Join-Path $projectDir 'runtime\cache'
$env:TMP = $env:TEMP
Set-Location -LiteralPath $projectDir
if (-not (Test-Path -LiteralPath $pythonExe)) {throw 'Local Python environment missing. Run scripts\restore.ps1 first.'}
if ($Upstream) {
    $profileFile = Join-Path $projectDir 'runtime\upstream-config.json'
    if (-not (Test-Path $profileFile)){
        & $pythonExe -c "import json,pathlib; p=json.loads(pathlib.Path('AI-Vtuber/config.json').read_text(encoding='utf-8')); p['webui']['ip']='127.0.0.1'; p['webui']['port']=18661; p['api_ip']='127.0.0.1'; pathlib.Path('runtime/upstream-config.json').write_text(json.dumps(p,ensure_ascii=False,indent=2),encoding='utf-8')"
        if ($LASTEXITCODE -ne 0){exit $LASTEXITCODE}
    }
    $env:LUNA_CONFIG_PATH=$profileFile
    if ($NoBrowser){$env:WEBUI_V3_NO_OPEN='1'}
    Set-Location -LiteralPath (Join-Path $projectDir 'AI-Vtuber')
    & $pythonExe -m webui_server
    exit $LASTEXITCODE
}
$baseUrl='http://127.0.0.1:18660'
function Test-Desk {
    try {
        $r=Invoke-RestMethod -Uri "$baseUrl/api/state" -TimeoutSec 2
        return ($null -ne $r.active -and $null -ne $r.drafts)
    } catch { return $false }
}
if (-not (Test-Desk)){
    $logs=Join-Path $projectDir 'runtime\logs'
    New-Item -ItemType Directory -Path $logs -Force | Out-Null
    $serverArgs = @('-m', 'studio.server')
    if ($Badminton){$serverArgs += '--badminton'}
    if ($Tickets){$serverArgs += '--tickets'}
    if ($Workroom){$serverArgs += '--workroom'}
    $service=Start-Process -FilePath $pythonExe -ArgumentList $serverArgs -WorkingDirectory $projectDir -PassThru -WindowStyle Hidden -RedirectStandardOutput (Join-Path $logs 'studio.out.log') -RedirectStandardError (Join-Path $logs 'studio.err.log')
    for ($attempt=0;$attempt -lt 35;$attempt++){
        if (Test-Desk){break}
        if ($service.HasExited){throw "Startup failed. See $logs\studio.err.log"}
        Start-Sleep -Milliseconds 250
    }
    if (-not (Test-Desk)){throw "Startup timed out. See $logs\studio.err.log"}
    Set-Content -LiteralPath (Join-Path $projectDir 'runtime\studio.pid') -Value $service.Id
}
$currentDesk=Invoke-RestMethod "$baseUrl/api/state"
if ([bool]$Workroom -ne [bool]$currentDesk.workroom) {
    throw 'A different studio session is already open. Stop it before switching rehearsal modes.'
}
if ($Badminton -or $Tickets) {
    $arena = (Invoke-RestMethod "$baseUrl/api/state").arena
    if (-not $arena -or ($Tickets -and -not $arena.source) -or ($Badminton -and $arena.source)) {
        throw 'A different studio session is already open. Stop it before switching rehearsal modes.'
    }
}
Write-Output $baseUrl
if (-not $NoBrowser){Start-Process $baseUrl}
