$ErrorActionPreference = 'Stop'
$env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
$env:DOTNET_SKIP_FIRST_TIME_EXPERIENCE = '1'
$env:DOTNET_CLI_HOME = Join-Path $PSScriptRoot '.dotnet-home'
$env:NUGET_PACKAGES = Join-Path $PSScriptRoot '.nuget\packages'

$project = Join-Path $PSScriptRoot 'server\SqliteApi.csproj'
$output = Join-Path $PSScriptRoot 'portable\PrivacyFirstAI'
dotnet publish $project -c Release -r win-x64 --self-contained true `
  -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true `
  -p:EnableCompressionInSingleFile=true -p:NuGetAudit=false -o $output
if ($LASTEXITCODE -ne 0) { throw 'Đóng gói ứng dụng thất bại.' }

$launcher = @'
@echo off
setlocal
cd /d "%~dp0"
set "PRIVACY_FIRST_AI_DATA_DIR=%~dp0database"
set "PRIVACY_FIRST_AI_OPEN_BROWSER=1"
if not exist "%PRIVACY_FIRST_AI_DATA_DIR%" mkdir "%PRIVACY_FIRST_AI_DATA_DIR%"
PrivacyFirstAI.exe
'@
Set-Content -LiteralPath (Join-Path $output 'Start-PrivacyFirstAI.bat') -Value $launcher -Encoding Ascii
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'README-PORTABLE.txt') -Destination $output -Force
$archive = Join-Path $PSScriptRoot 'portable\PrivacyFirstAI-Windows-x64.zip'
Compress-Archive -Path (Join-Path $output '*') -DestinationPath $archive -Force
Write-Host "Thư mục chạy được: $output"
Write-Host "Gói gửi sang máy khác: $archive"
