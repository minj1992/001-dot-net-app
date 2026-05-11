# Enterprise App Setup Guide

This guide provides step-by-step instructions for setting up and running the .NET Web API and React TypeScript application with MySQL.

## Project Structure

```text
EnterpriseApp/
├── client-app/           # React + TypeScript Frontend (Vite)
│   ├── src/
│   │   ├── components/   # UI Components (Navbar, etc.)
│   │   ├── pages/        # Application Pages (Login, Home, etc.)
│   │   └── api.ts        # Axios configuration
│   └── index.html        # Main HTML with New Relic RUM placeholder
├── Controllers/          # API Controllers (Auth, Logs)
├── Data/                 # Entity Framework Core Context
├── DTOs/                 # Data Transfer Objects for API
├── Models/               # Database Models (User)
├── appsettings.json      # Backend Configuration (DB & JWT)
├── Program.cs            # App Entry Point & Middleware
└── newrelic.config       # New Relic APM Configuration
```

## Prerequisites

1.  **.NET 8 SDK** installed.
2.  **Entity Framework Core Tool** installed globally:
    ```bash
    dotnet tool install --global dotnet-ef
    ```
3.  **Node.js & npm** installed.
4.  **MySQL Server** running locally.

---

## 1. Database Setup

1.  Open your MySQL terminal or a GUI (like MySQL Workbench).
2.  Create a new database named `enterprise_db`:
    ```sql
    CREATE DATABASE enterprise_db;
    ```
3.  The application uses **Entity Framework Core**. You don't need to create tables manually; the app will handle it via migrations.

---

## 2. Configuration

1.  Open `EnterpriseApp/appsettings.json`.
2.  Update the `DefaultConnection` string with your MySQL credentials:
    ```json
    "ConnectionStrings": {
      "DefaultConnection": "Server=localhost;Database=enterprise_db;User=root;Password=YOUR_PASSWORD;"
    }
    ```
    *Note: Replace `YOUR_PASSWORD` with your actual local MySQL password.*

---

## 3. Backend Execution

1.  Open your terminal and navigate to the **`EnterpriseApp`** folder:
    ```bash
    cd EnterpriseApp
    ```
2.  Apply database migrations (run these in the **`EnterpriseApp`** folder):
    ```bash
    dotnet ef migrations add InitialCreate
    dotnet ef database update
    ```
3.  Run the backend (run this in the **`EnterpriseApp`** folder):
    ```bash
    dotnet run
    ```

---

## 4. Frontend Execution

1.  Open a **new terminal** and navigate to the **`EnterpriseApp/client-app`** folder:
    ```bash
    cd EnterpriseApp/client-app
    ```
2.  Install dependencies (run this in the **`client-app`** folder):
    ```bash
    npm install
    ```
3.  Run the development server (run this in the **`client-app`** folder):
    ```bash
    npm run dev
    ```
4.  Open your browser at the URL shown (usually `http://localhost:5173`).

---

## 5. New Relic Integration

### APM (Application Performance Monitoring)
- Update `EnterpriseApp/newrelic.config` with your **License Key**.
- When deploying to Ubuntu/EC2, ensure the New Relic .NET agent is installed on the host.

### RUM (Real User Monitoring)
- Paste your New Relic Browser snippet into `EnterpriseApp/client-app/index.html` inside the `<script>` tag placeholder.

### Logs
- The `LogsController` already sends logs via the standard .NET `ILogger`.
- Ensure the New Relic agent has log forwarding enabled to see these in your dashboard.
