# Recruitivia

A full-stack job board and applicant tracker. Employers post jobs, applicants apply, and admins manage the site. Each of the 3 roles has its own dashboard and protected routes.

## Features

- **Applicant:** browse open jobs, apply once per job, track application status (Applied, Shortlisted, Rejected)
- **Employer:** post, edit and close jobs, view applicants, shortlist or reject them
- **Admin:** see site stats, list all users, delete jobs
- Register with automatic login, login, and logout that revokes the session on the server

## Tech stack

| Part | Technology |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Security, Spring Data JPA (Hibernate) |
| Database | MySQL 8 |
| Auth | JWT tokens, BCrypt password hashing, sessions table for logout |
| Frontend | React (Vite), React Router, Axios |

## Database

5 tables: `roles`, `users`, `job_listings`, `applications`, `sessions`. Applications have a unique rule on (job, applicant), so nobody can apply to the same job twice.

## API overview

| Who | Endpoints |
|---|---|
| Public | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout` |
| Any logged-in user | `GET /api/jobs` |
| Applicant | `POST /api/jobs/{id}/apply`, `GET /api/applications/mine` |
| Employer | `POST /api/jobs`, `GET /api/jobs/mine`, `PUT /api/jobs/{id}`, `PATCH /api/jobs/{id}/close`, `GET /api/jobs/{id}/applications`, `PATCH /api/applications/{id}/status` |
| Admin | `GET /api/admin/users`, `DELETE /api/admin/jobs/{id}`, `GET /api/admin/stats` |

## Security

- Passwords are stored as BCrypt hashes
- Role checks (`@PreAuthorize`) and ownership checks: an employer can only change their own jobs and applicants
- Nobody can register as ADMIN. The first admin is created at startup from private settings
- Logout marks the session as revoked, so the token stops working immediately
- Secrets live in `application-local.properties`, which is not committed to Git

## Performance: fixing an N+1 query problem

The open jobs endpoint loaded each job's employer with a separate query. Using JPQL `JOIN FETCH`, the job list now loads jobs and employers together.

| Job list with 21 jobs | Before | After |
|---|---|---|
| SQL queries | 23 | 2 |
| Response time (local, single run) | about 116 ms | about 34 ms |

Measured by turning on Hibernate SQL logging and counting the `select` statements for one request.

## Run it locally

**You need:** JDK 21 or newer, Node.js, MySQL 8.

1. Create the database in MySQL:

```sql
CREATE DATABASE Recruitivia;
```

2. Create `backend/src/main/resources/application-local.properties` (it is ignored by Git):

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/Recruitivia
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
jwt.secret=use-a-random-text-of-at-least-32-characters
admin.email=admin@example.com
admin.password=choose-a-strong-password
```

3. Start the backend (runs on port 8080):

```bash
cd backend
./mvnw spring-boot:run
```

On Windows PowerShell, use `.\mvnw spring-boot:run`.

4. Start the frontend (runs on port 5173):

```bash
cd frontend
npm install
npm run dev
```

5. Open http://localhost:5173. Register as an applicant or employer, or log in as the admin you set in step 2.

## Project structure

```
Recruitivia/
|-- backend/     Spring Boot API (controller, service, repository, entity, dto, security)
`-- frontend/    React app (pages, auth context, protected routes)
```

## Ideas for later

- Fix the same N+1 pattern in the other list endpoints
- Pagination and job search
- Deployment