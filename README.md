# CampusHire — Java Full Stack Placement Readiness Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-CampusHire%20Dashboard-blue?style=for-the-badge&logo=github)](https://tusharcodeup.github.io/campushire-java-fse/)
[![Java 23](https://img.shields.io/badge/Java-23-orange?style=for-the-badge&logo=openjdk)](https://www.oracle.com/java/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-green?style=for-the-badge&logo=springboot)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)

🚀 **Live Interactive Demo**: [https://tusharcodeup.github.io/campushire-java-fse/](https://tusharcodeup.github.io/campushire-java-fse/)

CampusHire is an end-to-end Java Full Stack (FSE) campus drive management system designed to track candidate registrations, system readiness, and Java FSE eligibility evaluation for placement officers.

---

## 🌐 Live Demo & Interactive Resume Showcase

Recruiters and hiring managers can explore the live placement officer cockpit directly in the browser:
👉 **[Launch CampusHire Live Demo Website](https://tusharcodeup.github.io/campushire-java-fse/)**

### Demo Highlights:
- **Interactive Readiness Dashboard**: Track total registered candidates, ready candidates, pending assessments, and average CGPA in real time.
- **Candidate Registration & Pipeline**: Register candidates, filter by status (All, Eligible, Pending, Disqualified), and search across college, skills, or branch.
- **Role Alignment Stack**: Interactive preview showcasing React, Spring REST, Spring Data JPA, Hibernate, Maven, PL/SQL, and Microservices architecture.
- **CSV Data Export**: Instant export of candidate pipelines for placement drives.

---

## 🛠️ Technology Stack & Architecture

- **Frontend**: React (Vite), HTML5, CSS3, JavaScript (ES6+), Glassmorphism UI
- **Backend Microservices**: Java 23, Spring Boot 3.x, Spring Core, Spring REST, Spring Data JPA, Hibernate
- **Persistence**: H2 (In-memory development DB), Oracle Database (PL/SQL packages & scoring scripts)
- **Build & Management**: Maven multi-module architecture, PowerShell scripts
- **Deployment**: GitHub Pages (`gh-pages`) for live portfolio preview

```text
[ React Frontend / GitHub Pages ]
               │
               ▼
[ Candidate Microservice (:8080) ] ──REST──► [ Readiness Microservice (:8081) ]
               │
               ▼
 [ Spring Data JPA / Hibernate ] ──► [ Oracle DB / H2 Database ]
```

---

## 📁 Repository Structure

```text
demo-website/            # Live interactive single-page demo (Deployed on GitHub Pages)
frontend/                # Full React + Vite dashboard application
services/
  candidate-service/     # Spring Boot microservice for candidate lifecycle & dashboard metrics
  readiness-service/     # Spring Boot microservice for Java FSE eligibility evaluation logic
database/oracle/         # Oracle PL/SQL schema & candidate metrics package scripts
docs/                    # Technical architecture & API documentation
scripts/                 # Automated PowerShell build, run, and test runners
pom.xml                  # Root Maven POM file
```

---

## 🚀 Local Quick Start

### Prerequisites
Ensure you have the following installed:
- Java JDK 17 or higher (`java -version`)
- Apache Maven (`mvn -version`)
- Node.js & npm (`node -version`)

### Option A: Automatic Launch (PowerShell)
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\run.ps1
```
This automatically starts both Spring Boot microservices and launches the React dashboard at `http://localhost:5173`.

### Option B: Manual Execution
1. **Start Readiness Service** (`:8081`):
   ```powershell
   mvn -pl services/readiness-service spring-boot:run
   ```
2. **Start Candidate Service** (`:8080`):
   ```powershell
   mvn -pl services/candidate-service spring-boot:run
   ```
3. **Start React Dashboard** (`:5173`):
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

---

## 🧪 Running Automated Tests

Run all backend microservice unit and integration tests:
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\test.ps1
```

---

## 🔗 Main API Endpoints

### Candidate Service (`:8080`)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health status |
| `GET` | `/api/dashboard` | Placement dashboard metrics |
| `GET` | `/api/candidates` | List & filter candidates |
| `POST` | `/api/candidates` | Register new applicant |
| `GET` | `/api/candidates/{id}` | Fetch candidate details |
| `GET` | `/api/candidates/{id}/eligibility` | Evaluate candidate readiness report |
| `PATCH` | `/api/candidates/{id}/status` | Update assessment status |
| `DELETE` | `/api/candidates/{id}` | Remove candidate from pipeline |

### Readiness Evaluation Service (`:8081`)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/readiness/health` | Readiness service health |
| `POST` | `/api/readiness/evaluate` | Java FSE eligibility rules evaluation |

---

## 💬 Interview Summary & Resume Pitch

Use this concise summary in technical interviews:

> *"CampusHire is a Java Full Stack microservice platform built for managing placement readiness for 2027 Java FSE hiring drives. I built a responsive React dashboard, a Spring Boot candidate microservice using Spring REST and Spring Data JPA, and a decoupled Spring Boot readiness evaluation service. The system includes Oracle PL/SQL stored procedures for batch scoring and analytics, and a live web demo hosted on GitHub Pages."*

---

## 👤 Author & GitHub Repo

- **GitHub Repository**: [TusharCodeup/campushire-java-fse](https://github.com/TusharCodeup/campushire-java-fse)
- **Live Demo Site**: [https://tusharcodeup.github.io/campushire-java-fse/](https://tusharcodeup.github.io/campushire-java-fse/)
