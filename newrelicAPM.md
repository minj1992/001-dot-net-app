# New Relic APM Integration Guide - Enterprise App

This document explains the architecture, configuration, and execution steps for the New Relic APM integration in this project.

## 1. System Visualization

```text
+------------------------------------------+          +---------------------------+
|        DOCKER CONTAINER (BACKEND)        |          |      NEW RELIC CLOUD      |
|                                          |          |                           |
|  +------------------------------------+  |          |  +---------------------+  |
|  |       ASP.NET Core Application     |  |          |  |  APM Entity:        |  |
|  |  (Uses NewRelic.Agent.Api NuGet)   |  |          |  |  Enterprise-App-DotNet |  |
|  +------------------------------------+  |          |  +---------------------+  |
|                  |                       |          |             ^             |
|                  v                       |          |             |             |
|  +------------------------------------+  |          |  +---------------------+  |
|  |        .NET Runtime (CoreCLR)      |  |          |  |  - Transaction Data |  |
|  |  (Hooks into profiling interface)  |  |          |  |  - Error Logs      |  |
|  +------------------------------------+  |          |  |  - DB Metrics       |  |
|                  |                       |          |  +---------------------+  |
|                  v                       |          |                           |
|  +------------------------------------+  |          |                           |
|  |      New Relic Profiler (.so)      |--|----------|--> HTTPS (Port 443)       |
|  | (Reads newrelic.config + ENV vars) |  |          |                           |
|  +------------------------------------+  |          |                           |
+------------------------------------------+          +---------------------------+
```

## 2. Configuration Details

### Key Identity Parameters
- **Application Name**: `Enterprise-App-DotNet` (Defined in `newrelic.config` and environment variables)
- **License Key**: `b0e64cedecb9c4f5963d658246b530ea117bNRAL`
- **Entity Creation**: New Relic creates the APM entity automatically upon the first successful "Harvest" cycle (data transmission).

### Required Environment Variables
These variables must be set in the `Dockerfile` or `docker-compose.yml` for the profiler to attach:
- `CORECLR_ENABLE_PROFILING=1`: Enables the profiling interface.
- `CORECLR_PROFILER={36032161-FFC0-4B61-B559-F6C5D41BAE5A}`: The GUID for the New Relic Profiler.
- `CORECLR_NEWRELIC_HOME=/app/newrelic`: The home directory for agent binaries.
- `CORECLR_PROFILER_PATH=/app/newrelic/libNewRelicProfiler.so`: Path to the actual profiler library.

## 3. Implementation Steps

### Step 1: Project Setup (NuGet)
We added the following packages to `EnterpriseApp.csproj`:
- `NewRelic.Agent`: Installs the agent binaries into the `/newrelic` folder during build.
- `NewRelic.Agent.Api`: Allows manual instrumentation and forced initialization in code.

### Step 2: Code Initialization
In `Program.cs`, we added:
```csharp
using NewRelic.Api.Agent;
// ...
NewRelic.Api.Agent.NewRelic.SetApplicationName("Enterprise-App-DotNet");
NewRelic.Api.Agent.NewRelic.GetAgent().CurrentTransaction.AddCustomAttribute("AppStartup", "True");
```

### Step 3: Dockerization
The `Dockerfile` is configured to:
1. Install system dependencies (`libicu-dev`, `procps`).
2. Copy `newrelic.config` to the app root and the agent home.
3. Set all `CORECLR` environment variables.
4. Ensure the `logs` directory has write permissions.

## 4. How to Execute

1. **Clean Rebuild**:
   ```bash
   docker-compose down && docker-compose up --build -d
   ```

2. **Generate Traffic**:
   Access [http://localhost:3000](http://localhost:3000) and perform a **Registration** or **Login**. This triggers the code path that New Relic monitors.

3. **Verify Locally**:
   Check if the agent has created log files:
   ```bash
   docker exec enterprise-backend ls -R /app/newrelic/logs
   ```

4. **View in New Relic**:
   - Login to [New Relic One](https://one.newrelic.com).
   - Navigate to **APM & Services**.
   - Look for **Enterprise-App-DotNet**. (It takes 2-3 minutes to appear).

## 5. Troubleshooting
If data does not appear:
- Check `NewRelic.Profiler.log` for "Profiler connection successful".
- Ensure the `NEW_RELIC_LICENSE_KEY` is correct.
- Verify the backend can reach the internet (specifically `collector.newrelic.com`).
