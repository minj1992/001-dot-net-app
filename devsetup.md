# EnterpriseApp - Developer Setup Guide

## Project Overview

A full-stack enterprise application with:

- **Backend**: .NET 8 Web API with Entity Framework Core
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS
- **Database**: MySQL 8.0
- **Monitoring**: New Relic APM & RUM

---

## Project Structure

```text
EnterpriseApp/
├── Controllers/              # API Controllers (Auth, Logs)
├── Data/                     # EF Core DbContext
├── DTOs/                     # Data Transfer Objects
├── Migrations/               # EF Core Migrations
├── Models/                   # Database Models (User)
├── Properties/               # Launch settings
├── client-app/               # React + TypeScript Frontend (Vite)
│   ├── src/
│   │   ├── components/       # UI Components (Navbar, etc.)
│   │   ├── pages/            # Application Pages (Login, Home, etc.)
│   │   └── api.ts            # Axios configuration
│   ├── Dockerfile            # Frontend Docker build
│   └── index.html            # Main HTML
├── appsettings.json          # Backend Configuration (DB & JWT)
├── Program.cs                # App Entry Point & Middleware
├── Dockerfile                # Backend Docker build
├── docker-compose.yml        # Full stack Docker Compose
├── newrelic.config           # New Relic APM Configuration
└── EnterpriseApp.csproj      # .NET project file
```

---

## Prerequisites

| Tool           | Version  | Download                                      |
|----------------|----------|-----------------------------------------------|
| .NET SDK       | 8.0+     | https://dotnet.microsoft.com/download/dotnet/8.0 |
| Node.js        | 20+      | https://nodejs.org/                            |
| MySQL Server   | 8.0+     | https://dev.mysql.com/downloads/               |
| Docker Desktop | Latest   | https://www.docker.com/products/docker-desktop |
| EF Core CLI    | 8.0+     | `dotnet tool install --global dotnet-ef`       |

---

## Option 1: Docker Compose (Recommended)

This is the easiest way to get the entire stack running. No need to install MySQL or Node.js locally.

### 1. Build and Start All Services

```bash
cd EnterpriseApp
docker-compose up --build
```

### 2. Access the Application

| Service       | URL                          |
|---------------|------------------------------|
| Frontend      | http://localhost:3000         |
| Backend API   | http://localhost:5071/api     |
| Swagger UI    | http://localhost:5071/swagger |
| MySQL         | localhost:3306               |

### 3. Docker Compose Services

```yaml
services:
  db:        # MySQL 8.0 — Port 3306
  backend:   # .NET 8 API — Port 5071
  frontend:  # React via Nginx — Port 3000
```

- The **backend** waits for MySQL to be healthy before starting.
- The **frontend** waits for the backend to be available.
- EF Core **migrations run automatically** on backend startup with retry logic (10 retries, 5s interval).

### 4. Common Docker Commands

```bash
# Start in detached mode
docker-compose up --build -d

# View logs
docker-compose logs -f

# View logs for a specific service
docker-compose logs -f backend

# Stop all services
docker-compose down

# Stop and remove database volume (fresh start)
docker-compose down -v

# Rebuild a specific service
docker-compose up --build backend

# Access MySQL shell inside container
docker exec -it enterprise-db mysql -u root -p
```

### 5. Environment Variables (Docker)

These are configured in `docker-compose.yml`:

| Variable                                | Service  | Description                  |
|-----------------------------------------|----------|------------------------------|
| `MYSQL_ROOT_PASSWORD`                   | db       | MySQL root password          |
| `MYSQL_DATABASE`                        | db       | Database name                |
| `ConnectionStrings__DefaultConnection`  | backend  | MySQL connection string      |
| `ASPNETCORE_URLS`                       | backend  | Backend listen URL           |
| `NEW_RELIC_LICENSE_KEY`                  | backend  | New Relic license key        |
| `NEW_RELIC_APP_NAME`                    | backend  | New Relic application name   |
| `VITE_API_URL`                          | frontend | Backend API URL (build arg)  |

---

## Option 2: Local Development (Without Docker)

### 1. Database Setup

1. Start your local MySQL server.
2. Create the database:
   ```sql
   CREATE DATABASE enterprise_db;
   ```

### 2. Backend Configuration

Update `appsettings.json` with your MySQL credentials:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=enterprise_db;User=root;Password=YOUR_PASSWORD;"
  },
  "Jwt": {
    "Key": "ThisIsASecretKeyForEnterpriseApp2026",
    "Issuer": "EnterpriseAppIssuer",
    "Audience": "EnterpriseAppAudience"
  }
}
```

### 3. Run Backend

```bash
cd EnterpriseApp

# Restore dependencies
dotnet restore

# Apply database migrations
dotnet ef database update

# Run the API
dotnet run
```

The backend starts at **http://localhost:5071** with Swagger UI at **http://localhost:5071/swagger**.

### 4. Run Frontend

```bash
cd EnterpriseApp/client-app

# Install dependencies
npm install

# Start dev server
npm run dev
```

The frontend starts at **http://localhost:5173**. It connects to the backend API at `http://localhost:5071/api` by default (configured in `src/api.ts`).

### 5. Frontend Scripts

```bash
npm run dev       # Start development server
npm run build     # TypeScript check + production build
npm run lint      # Run ESLint
npm run preview   # Preview production build
```

---

## API Endpoints

| Method | Endpoint              | Description         | Auth Required |
|--------|-----------------------|---------------------|---------------|
| POST   | `/api/auth/register`  | Register a new user | No            |
| POST   | `/api/auth/login`     | Login and get JWT   | No            |
| GET    | `/api/logs`           | Get application logs| Yes           |

---

## Tech Stack

### Backend

| Package                              | Purpose                    |
|--------------------------------------|----------------------------|
| Pomelo.EntityFrameworkCore.MySql     | MySQL EF Core provider     |
| Microsoft.AspNetCore.Authentication.JwtBearer | JWT authentication |
| BCrypt.Net-Next                      | Password hashing           |
| Swashbuckle.AspNetCore               | Swagger / OpenAPI          |
| NewRelic.Agent                       | APM monitoring             |

### Frontend

| Package          | Purpose              |
|------------------|----------------------|
| React 19         | UI framework         |
| React Router 7   | Client-side routing  |
| Axios            | HTTP client          |
| Tailwind CSS 4   | Utility-first CSS    |
| Lucide React     | Icon library         |

---

## New Relic Integration

### APM (Backend)

- Update the `NEW_RELIC_LICENSE_KEY` in `docker-compose.yml` or set it as an environment variable.
- Configuration is in `newrelic.config`.

### RUM (Frontend)

- Paste your New Relic Browser snippet into `client-app/index.html` inside the `<script>` tag placeholder.

### Log Forwarding

- The `LogsController` sends logs via `ILogger`.
- Ensure the New Relic agent has log forwarding enabled.

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Backend can't connect to MySQL (Docker) | Ensure `db` service is healthy: `docker-compose ps` |
| Port 3306 already in use | Stop local MySQL or change the port mapping in `docker-compose.yml` |
| Port 5071 already in use | Change the port mapping in `docker-compose.yml` |
| Frontend shows network error | Verify `VITE_API_URL` points to the correct backend URL |
| Migrations fail | Check MySQL credentials in connection string |
| Docker build fails | Run `docker-compose build --no-cache` for a clean build |
