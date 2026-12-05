# Return keys to the calling process only. The persistent key is protected by Windows DPAPI.
function Get-LocalChannelKeys([string]$Directory) {
  Add-Type -AssemblyName System.Security
  $null = [IO.Directory]::CreateDirectory($Directory)
  $sid = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
  & icacls.exe $Directory '/inheritance:r' '/grant:r' "*${sid}:(OI)(CI)F" '*S-1-5-18:(OI)(CI)F' | Out-Null
  if ($LASTEXITCODE -ne 0) { throw '无法保护本地频道数据目录' }
  $path = Join-Path $Directory 'mongo-key.dpapi'
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
  try {
    if (!(Test-Path -LiteralPath $path)) {
      if ((Test-Path -LiteralPath (Join-Path $Directory 'mongo-storage.v1')) -or (Test-Path -LiteralPath (Join-Path $Directory 'migration-pending.v1'))) {
        throw '缺少 MongoDB 登录凭据密钥，请从本机迁移备份恢复密钥。'
      }
      $raw = New-Object byte[] 32
      $rng.GetBytes($raw)
      $wrapped = [Security.Cryptography.ProtectedData]::Protect($raw, $null, 'CurrentUser')
      $tmp = Join-Path $Directory ([guid]::NewGuid().ToString() + '.key.tmp')
      [IO.File]::WriteAllBytes($tmp, $wrapped)
      try { [IO.File]::Move($tmp,$path) } catch { if (!(Test-Path -LiteralPath $path)) { throw } }
      finally { if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp } }
    }
    $raw = [Security.Cryptography.ProtectedData]::Unprotect([IO.File]::ReadAllBytes($path), $null, 'CurrentUser')
    $tokenPath = Join-Path $Directory 'executor-token.dpapi'
    if (!(Test-Path -LiteralPath $tokenPath)) {
      $fresh = New-Object byte[] 32
      $rng.GetBytes($fresh)
      $wrappedToken = [Security.Cryptography.ProtectedData]::Protect($fresh, $null, 'CurrentUser')
      [IO.File]::WriteAllBytes($tokenPath, $wrappedToken)
    }
    $token = [Security.Cryptography.ProtectedData]::Unprotect([IO.File]::ReadAllBytes($tokenPath), $null, 'CurrentUser')
    return @{ AITO_LOCAL_DATA_KEY=[Convert]::ToBase64String($raw); AITO_LOCAL_EXECUTOR_TOKEN=[Convert]::ToBase64String($token) }
  } finally { $rng.Dispose() }
}
