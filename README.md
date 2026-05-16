# CampusHire

CampusHire is a Java Full Stack project for managing 2027 Java FSE campus-drive registrations. It helps a placement team register candidates, validate Java full-stack readiness, track assessment setup, and manage selection status from one dashboard.

## Why this project fits a Java FSE role

- Java backend with layered architecture: model, repository, service, and HTTP server.
- REST-style APIs for candidate registration, search, dashboard metrics, eligibility checks, status updates, and deletion.
- Frontend dashboard using HTML, CSS, and JavaScript with live API calls.
- Business rules for Java FSE readiness: Java, SQL, frontend skill, CGPA, graduation year, and system setup.
- Testable service layer with a command-line test runner.

## Tech stack

- Java 23
- JDK HTTP Server
- HTML5, CSS3, JavaScript
- Git and GitHub

The project avoids Maven/Gradle so it can run immediately on a machine that only has the JDK installed.

## Project structure

```text
frontend/
  index.html
  styles.css
  app.js
src/
  main/java/com/campushire/
    CampusHireApplication.java
    model/
    repository/
    service/
    server/
  test/java/com/campushire/
    CandidateServiceTest.java
scripts/
  build.ps1
  run.ps1
  test.ps1
```

## Run locally

Open PowerShell in the project folder and run:

```powershell
.\scripts\run.ps1
```

Then open:

```text
http://localhost:8080
```

Use another port if 8080 is busy:

```powershell
.\scripts\run.ps1 9090
```

## Run tests

```powershell
.\scripts\test.ps1
```

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check server health |
| GET | `/api/dashboard` | Dashboard totals and readiness metrics |
| GET | `/api/candidates` | List or search candidates |
| POST | `/api/candidates` | Register a candidate |
| GET | `/api/candidates/{id}` | Fetch one candidate |
| GET | `/api/candidates/{id}/eligibility` | View readiness report |
| PATCH | `/api/candidates/{id}/status` | Update candidate status |
| DELETE | `/api/candidates/{id}` | Remove a candidate |

Example request:

```json
{
  "name": "Priya Sharma",
  "email": "priya@example.com",
  "college": "City Engineering College",
  "branch": "CSE",
  "cgpa": 8.2,
  "graduationYear": 2027,
  "skills": ["Java", "SQL", "React", "Git"],
  "systemReady": true
}
```

## Interview explanation

Use this short explanation:

> CampusHire is a Java full-stack placement readiness dashboard. I built a layered Java backend with REST-style APIs, validation rules, repository-based data handling, and a responsive frontend that consumes those APIs. The main business logic evaluates whether a candidate is ready for a Java FSE assessment based on Java, SQL, frontend skills, CGPA, graduation year, and system setup status.

## What to improve next

- Replace in-memory repository with MySQL or PostgreSQL.
- Add Spring Boot, Spring Data JPA, and Bean Validation when Maven/Gradle is available.
- Add login roles for placement officer and candidate.
- Add CSV export for registered students.
- Deploy backend and frontend together on Render, Railway, or an EC2 instance.

## Push to GitHub

Create an empty GitHub repository, then run:

```powershell
git add .
git commit -m "Build CampusHire Java FSE project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/campushire-java-fse.git
git push -u origin main
```

If `origin` already exists, use:

```powershell
git remote set-url origin https://github.com/YOUR_USERNAME/campushire-java-fse.git
git push -u origin main
```

