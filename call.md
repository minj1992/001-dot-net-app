# Daily Standup - New Relic APM Integration Summary

Use these points to explain how the integration works and how data flows to New Relic.

## 1. How the Agent Attaches
The integration starts at the **.NET Runtime (CoreCLR)** level. By setting the `CORECLR_ENABLE_PROFILING=1` environment variable, we instruct the runtime to load the New Relic Profiler (`.so` file) into the same memory space as our application during startup.

## 2. How the App is Identified
New Relic identifies our application using two primary pieces of metadata provided in the `Dockerfile`:
- **NEW_RELIC_APP_NAME**: This sets the name of the **Entity** (e.g., `Enterprise-App-DotNet`). If this name doesn't exist in the dashboard, New Relic creates it automatically.
- **NEW_RELIC_LICENSE_KEY**: This is the unique "ID Card" that tells the agent exactly which New Relic account should receive the data.

## 3. Data Collection (Auto-Instrumentation)
The agent automatically "wraps" around standard libraries. When a user hits an API endpoint or the app makes a database call (MySQL), the agent records:
- **Transaction duration** (how long the request took).
- **External calls** (DB queries, third-party APIs).
- **Error details** (Stack traces of crashes).

## 4. Transmission (The Harvest Cycle)
The agent does not send data for every single request immediately. Instead, it collects data in a local buffer and performs a **"Harvest" every 60 seconds**. It then sends this aggregated data to New Relic's collectors via **HTTPS (Port 443)**.

## 5. Key Components (6-7 Key Points)
1. **NuGet Agent**: We used the `NewRelic.Agent` package, which bundles the profiler binaries directly within our `/app` directory for maximum Docker portability.
2. **Environment Variables**: The `CORECLR_*` variables are the "glue" that connects the .NET process to the New Relic profiler.
3. **newrelic.config**: Acts as the local configuration file for fine-tuning (e.g., ignoring specific error codes like 401/404).
4. **Agent API**: We added `NewRelic.Api.Agent` to the code to manually force initialization and track the app's startup event.
5. **Health Checks**: We implemented database retry logic in `Program.cs` to ensure the app stays alive long enough for the agent to connect while the DB initializes.
6. **Docker Orchestration**: The `docker-compose.yml` centralizes the identity (App Name/Key) so we can change monitoring targets without rebuilding the code.
7. **APM Entity**: The final "Destination" where New Relic visualizes the throughput, response time, and error rate for the team.
