$ErrorActionPreference = 'Stop'
$env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
$env:DOTNET_SKIP_FIRST_TIME_EXPERIENCE = '1'
$env:DOTNET_CLI_HOME = Join-Path $PSScriptRoot '.dotnet-home'
$env:NUGET_PACKAGES = Join-Path $PSScriptRoot '.nuget\packages'
$env:PRIVACY_FIRST_AI_DATA_DIR = Join-Path $PSScriptRoot 'database'
$env:PRIVACY_FIRST_AI_OPEN_BROWSER = '1'
$project = Join-Path $PSScriptRoot 'server\SqliteApi.csproj'
Set-Location (Join-Path $PSScriptRoot 'server')
dotnet run --project $project
