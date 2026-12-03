#!/bin/sh
set -eu

project_root=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)

if command -v dotnet >/dev/null 2>&1; then
  dotnet_cli=$(command -v dotnet)
elif [ -x "$project_root/.dotnet-home/dotnet" ]; then
  dotnet_cli="$project_root/.dotnet-home/dotnet"
else
  printf '%s\n' "Cần cài .NET 10 SDK trước khi chạy ứng dụng." >&2
  exit 1
fi

export DOTNET_CLI_HOME="$project_root/.dotnet-home"
export NUGET_PACKAGES="$project_root/.nuget/packages"
export DOTNET_CLI_TELEMETRY_OPTOUT=1
export DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1
export PRIVACY_FIRST_AI_DATA_DIR="$project_root/database"
export PRIVACY_FIRST_AI_OPEN_BROWSER=1

cd "$project_root/server"
exec "$dotnet_cli" run --project SqliteApi.csproj
