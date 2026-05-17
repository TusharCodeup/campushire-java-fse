# CampusHire Architecture

CampusHire is now structured as a Java full-stack microservices project.

## Services

```text
React Frontend :5173
        |
        v
candidate-service :8080
        |
        v
readiness-service :8081
```

## Technology Mapping

| Requirement | Where it is used |
| --- | --- |
| React | `frontend/` Vite React dashboard |
| Maven | Root `pom.xml` multi-module build |
| Spring Core | Constructor injection and service beans |
| Spring Boot | Both backend services |
| Spring REST | REST controllers in both services |
| Spring Data JPA | `CandidateRepository` |
| Hibernate | JPA provider for `CandidateEntity` |
| PL/SQL | `database/oracle/` schema and package scripts |
| Microservices | `candidate-service` and `readiness-service` |

## Data Flow

1. React calls `candidate-service` through `/api/candidates` and `/api/dashboard`.
2. `candidate-service` stores candidate data through Spring Data JPA.
3. Hibernate maps `CandidateEntity` to relational tables.
4. `candidate-service` calls `readiness-service` for Java FSE eligibility checks.
5. If `readiness-service` is down during a local demo, `candidate-service` uses a local fallback evaluator.

## Database Modes

The local profile uses H2 in Oracle compatibility mode so the app is easy to run.

The `database/oracle` folder contains PL/SQL scripts for an Oracle deployment:

- `001_schema.sql` creates candidate tables, sequence, trigger, and indexes.
- `002_candidate_metrics_pkg.sql` creates a package for readiness scoring and dashboard metrics.

## Interview Talking Point

This project shows the same business feature across frontend, REST APIs, service logic, persistence, and database-level PL/SQL. The microservice split keeps candidate management separate from assessment-readiness rules, which makes the readiness logic independently deployable and testable.

