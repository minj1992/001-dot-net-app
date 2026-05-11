# Build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["EnterpriseApp.csproj", "./"]
RUN dotnet restore "EnterpriseApp.csproj"
COPY . .
RUN dotnet build "EnterpriseApp.csproj" -c Release -o /app/build

# Publish stage
FROM build AS publish
RUN dotnet publish "EnterpriseApp.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Final stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
COPY --from=publish /app/publish .

# Explicitly copy newrelic.config if not already in publish
COPY newrelic.config .
COPY newrelic.config ./newrelic/newrelic.config

# Install dependencies for the agent
RUN apt-get update && apt-get install -y wget ca-certificates gnupg libicu-dev procps \
    && rm -rf /var/lib/apt/lists/*

# Set New Relic Environment Variables (aligned with official Docker guide)
ENV CORECLR_ENABLE_PROFILING=1 \
    CORECLR_PROFILER={36032161-FFC0-4B61-B559-F6C5D41BAE5A} \
    CORECLR_NEWRELIC_HOME=/app/newrelic \
    CORECLR_PROFILER_PATH=/app/newrelic/libNewRelicProfiler.so \
    NEW_RELIC_LICENSE_KEY=b0e64cedecb9c4f5963d658246b530ea117bNRAL \
    NEW_RELIC_APP_NAME="Enterprise-App-DotNet" \
    NEW_RELIC_DISTRIBUTED_TRACING_ENABLED=true

# Fix permissions for the logs directory
RUN mkdir -p /app/newrelic/logs && chmod -R 777 /app/newrelic/logs

EXPOSE 8080
USER root
ENTRYPOINT ["dotnet", "EnterpriseApp.dll"]
