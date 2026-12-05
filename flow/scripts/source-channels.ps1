# Start the source API and the Windows publishing worker with one session token.
param([Parameter(Mandatory)][string]$SauRoot)
$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$env:AITO_SAU_ROOT = (Resolve-Path -LiteralPath $SauRoot).Path
$python = Join-Path $env:AITO_SAU_ROOT '.venv\Scripts\python.exe'
if (!(Test-Path -LiteralPath $python)) { throw 'Prepare the social-auto-upload environment first.' }
$env:AITO_DOUYIN_DATA = Join-Path $repo '.local\data\douyin-local'
. (Join-Path $PSScriptRoot 'douyin-local\local-keys.ps1')
$keys = Get-LocalChannelKeys $env:AITO_DOUYIN_DATA
$env:AITO_LOCAL_STORAGE = 'mongo'
$env:AITO_LOCAL_EXECUTOR_TOKEN = $keys.AITO_LOCAL_EXECUTOR_TOKEN
$logs = Join-Path $repo '.local'
$config = Join-Path $repo 'project\aitoearn-backend\apps\aitoearn-server\config\local.config.yaml'
$env:AITO_SOURCE_SERVER_PORT = & node -e "const f=require('node:fs'),r=require('node:module').createRequire(process.argv[1]);console.log(r('yaml').parse(f.readFileSync(process.argv[2],'utf8')).port)" (Join-Path $repo 'project\aitoearn-backend\package.json') $config
if ($LASTEXITCODE) { throw 'Run source-dev.cjs setup first.' }
$workerPort = if ($env:AITO_SOURCE_WORKER_PORT) { [int]$env:AITO_SOURCE_WORKER_PORT } else { 3086 }
foreach ($port in @([int]$env:AITO_SOURCE_SERVER_PORT, $workerPort)) {
    $probe = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, $port)
    try { $probe.Start() } finally { $probe.Stop() }
}
$api = $null
$worker = $null
try {
    $env:AITO_LOCAL_DATA_KEY = $keys.AITO_LOCAL_DATA_KEY
    $api = Start-Process -FilePath (Get-Command node.exe).Source -ArgumentList 'scripts/source-dev.cjs','server' -PassThru -WindowStyle Hidden -WorkingDirectory $repo -RedirectStandardOutput (Join-Path $logs 'channels-api.out.log') -RedirectStandardError (Join-Path $logs 'channels-api.err.log')
    Remove-Item Env:AITO_LOCAL_DATA_KEY
    Write-Host "Waiting for the source API. Build log: $logs\channels-api.out.log"
    $health = "http://127.0.0.1:$($env:AITO_SOURCE_SERVER_PORT)/health"
    while ($true) {
        if ($api.HasExited) { throw "Source API exited. See $logs\channels-api.err.log" }
        try { if ((Invoke-RestMethod $health -TimeoutSec 2) -eq 'OK') { break } } catch {}
        Start-Sleep -Seconds 1
    }
    $worker = Start-Process -FilePath $python -ArgumentList '-B','-u','server.py' -PassThru -WindowStyle Hidden -WorkingDirectory (Join-Path $PSScriptRoot 'douyin-local') -RedirectStandardOutput (Join-Path $logs 'channels.out.log') -RedirectStandardError (Join-Path $logs 'channels.err.log')
    Write-Host "Source API ready. Starting publishing worker on port $workerPort. Press Ctrl+C to stop."
    while (!$api.HasExited -and !$worker.HasExited) { Start-Sleep -Seconds 1 }
    throw "A source process exited. See $logs\channels*.log"
} finally {
    foreach ($child in @($worker, $api)) {
        if ($child -and !$child.HasExited) { & taskkill.exe /PID $child.Id /T /F | Out-Null }
    }
    Remove-Item Env:AITO_LOCAL_DATA_KEY,Env:AITO_LOCAL_EXECUTOR_TOKEN -ErrorAction SilentlyContinue
}
