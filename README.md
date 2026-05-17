# CampusHire

CampusHire is a Java Full Stack placement-readiness platform for a 2027 Java FSE hiring drive. It now uses React, Maven, Spring Boot microservices, Spring REST, Spring Data JPA, Hibernate, and Oracle PL/SQL assets.

## Stack Used

- React with Vite for the frontend dashboard
- Maven multi-module project structure
- Spring Core dependency injection
- Spring Boot services
- Spring REST APIs
- Spring Data JPA repositories
- Hibernate ORM
- H2 for local persistence
- Oracle PL/SQL scripts for production-style database logic
- Microservices split between candidate management and readiness evaluation

## Architecture

```text
frontend/ React app on :5173
        |
        v
services/candidate-service on :8080
        |
        v
services/readiness-service on :8081
```

Read more in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Project Structure

```text
database/oracle/
  001_schema.sql
  002_candidate_metrics_pkg.sql
docs/
  ARCHITECTURE.md
frontend/
  src/
  package.json
services/
  candidate-service/
  readiness-service/
scripts/
  build.ps1
  run.ps1
  test.ps1
pom.xml
```

## Prerequisites

Install these before running the upgraded version:

- Java 17 or newer
- Maven
- Node.js and npm

Check them:

```powershell
java -version
mvn -version
node --version
npm --version
```

## Run Locally

From PowerShell:

```powershell
cd D:\campushire-java-fse
powershell -ExecutionPolicy Bypass -File .\scripts\run.ps1
```

Then open:

```text
http://localhost:5173
```

The script starts:

- Readiness service: `http://localhost:8081`
- Candidate service: `http://localhost:8080`
- React frontend: `http://localhost:5173`

## Manual Run Commands

Terminal 1:

```powershell
cd D:\campushire-java-fse
mvn -pl services/readiness-service spring-boot:run
```

Terminal 2:

```powershell
cd D:\campushire-java-fse
mvn -pl services/candidate-service spring-boot:run
```

Terminal 3:

```powershell
cd D:\campushire-java-fse\frontend
npm install
npm run dev
```

## Run Tests

```powershell
cd D:\campushire-java-fse
powershell -ExecutionPolicy Bypass -File .\scripts\test.ps1
```

## Build Everything

```powershell
cd D:\campushire-java-fse
powershell -ExecutionPolicy Bypass -File .\scripts\build.ps1
```

## Main API Endpoints

Candidate service:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Candidate service health |
| GET | `/api/dashboard` | Dashboard totals |
| GET | `/api/candidates` | Search candidates |
| POST | `/api/candidates` | Register candidate |
| GET | `/api/candidates/{id}` | Candidate details |
| GET | `/api/candidates/{id}/eligibility` | Readiness report |
| PATCH | `/api/candidates/{id}/status` | Update status |
| DELETE | `/api/candidates/{id}` | Delete candidate |

Readiness service:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/readiness/health` | Readiness service health |
| POST | `/api/readiness/evaluate` | Evaluate Java FSE readiness |

## Interview Explanation

Use this:

> CampusHire is a Java Full Stack microservices project for Java FSE placement readiness. I built a React dashboard, a Spring Boot candidate service using Spring REST, Spring Data JPA and Hibernate, and a separate Spring Boot readiness service for eligibility rules. The database layer includes Oracle PL/SQL scripts for schema setup, scoring, shortlisting, and dashboard metrics.

## GitHub Push

The repository is already connected to:

```text
https://github.com/TusharCodeup/campushire-java-fse
```

After changes:

```powershell
cd D:\campushire-java-fse
git add .
git commit -m "Upgrade to Spring Boot microservices and React"
git push
```

