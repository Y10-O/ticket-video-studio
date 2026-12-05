param(
  [Parameter(Mandatory)][ValidateSet('check','rehearse','apply','rollback')][string]$Action,
  [string]$DevRoot = $(if ($env:AITO_DEV) { $env:AITO_DEV } else { Join-Path $PSScriptRoot '..\..\.local' })
)
$ErrorActionPreference='Stop'
if (Test-Path -LiteralPath (Join-Path $DevRoot 'env.ps1')) { . (Join-Path $DevRoot 'env.ps1') }
$env:AITO_DOUYIN_DATA=Join-Path $DevRoot 'data\douyin-local'
if ($Action -in 'apply','rollback') {
  . (Join-Path $PSScriptRoot 'local-keys.ps1')
  $keys=Get-LocalChannelKeys $env:AITO_DOUYIN_DATA
  $env:AITO_LOCAL_DATA_KEY=$keys.AITO_LOCAL_DATA_KEY
}
try {
  & node --no-warnings (Join-Path $PSScriptRoot 'migrate.cjs') $Action
  if ($LASTEXITCODE -ne 0) { throw "本地频道数据库操作失败 ($Action)" }
} finally { Remove-Item Env:AITO_LOCAL_DATA_KEY -ErrorAction SilentlyContinue }
