param([Parameter(Mandatory=$true)][string]$OutputPath)
$ErrorActionPreference = 'Stop'
[Console]::InputEncoding = [Text.UTF8Encoding]::new($false)
$textToSpeak = [Console]::In.ReadToEnd()
Add-Type -AssemblyName System.Speech
$voice = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
    $chinese = $voice.GetInstalledVoices() | Where-Object { $_.Enabled -and $_.VoiceInfo.Culture.Name -like 'zh-*' } | Select-Object -First 1
    if (-not $chinese) { throw 'Windows Chinese desktop speech voice is unavailable.' }
    $voice.SelectVoice($chinese.VoiceInfo.Name)
    $voice.SetOutputToWaveFile($OutputPath)
    $voice.Speak($textToSpeak)
} finally { $voice.Dispose() }
