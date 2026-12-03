FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY server/SqliteApi.csproj server/
RUN dotnet restore server/SqliteApi.csproj
COPY . .
RUN dotnet publish server/SqliteApi.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
RUN apt-get update \
    && apt-get install -y --no-install-recommends libsqlite3-dev \
    && rm -rf /var/lib/apt/lists/*
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://0.0.0.0:10000
ENV DATABASE_DIR=/var/data
ENV REQUIRE_HTTPS=true
EXPOSE 10000
ENTRYPOINT ["dotnet", "PrivacyFirstAI.dll"]
