$ErrorActionPreference = 'Stop'
$projectDir = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location -LiteralPath $projectDir
$upstream = Join-Path $projectDir 'AI-Vtuber'
$revision = 'c430ee71f208f45850c1ab25c85f2a70e9b09d72'
$env:GIT_LFS_SKIP_SMUDGE = '1'

# An existing checkout can contain operator changes. Only populate a new directory.
if (!(Test-Path -LiteralPath $upstream)) {
    $tmp = Join-Path $projectDir ('runtime\upstream-' + [guid]::NewGuid())
    New-Item -ItemType Directory -Force -Path $tmp | Out-Null
    & git -C $tmp init --quiet
    if ($LASTEXITCODE) { throw 'git init failed' }
    & git -C $tmp fetch --quiet --depth=1 https://github.com/Ikaros-521/AI-Vtuber.git $revision
    if ($LASTEXITCODE) { throw 'Could not fetch the pinned AI-Vtuber revision' }
    & git -C $tmp -c core.longpaths=true checkout --quiet --detach $revision
    if ($LASTEXITCODE) { throw 'AI-Vtuber checkout failed' }
    & git -C $tmp apply --unidiff-zero --ignore-space-change (Join-Path $PSScriptRoot 'upstream-chatgpt.patch')
    if ($LASTEXITCODE) { throw 'AI-Vtuber adapter patch failed' }
    [IO.Directory]::Move($tmp, $upstream)
}
if (!(Test-Path -LiteralPath (Join-Path $upstream 'luna\common\helpers.py'))) {
    throw 'The existing AI-Vtuber directory is incomplete. Check its contents before retrying.'
}
$uv = Join-Path $projectDir 'runtime\tools\uv.exe'
if (!(Test-Path -LiteralPath $uv)) { $uv = (Get-Command uv.exe -ErrorAction Stop).Source }
$python = Join-Path $projectDir '.venv\Scripts\python.exe'
if (!(Test-Path -LiteralPath $python)) {
    & $uv venv --python 3.11 .venv
    if ($LASTEXITCODE) { throw 'Python 3.11 environment creation failed' }
}
& $uv pip install --python $python -r resources\windows.lock.txt
if ($LASTEXITCODE) { throw 'Python dependency installation failed' }
