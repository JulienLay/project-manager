# Project Manager

A full-stack project management application built with **Java, Spring Boot, React and TypeScript**.

The application allows authenticated users to manage projects through a REST API and a responsive web interface. It includes JWT authentication, project management, filtering, pagination and automated testing.

## Features

### Authentication and security

- User registration through the REST API.
- Login through the web interface.
- JWT-based authentication.
- Stateless Spring Security configuration.
- Role-based access control (`USER`, `ADMIN`).
- Protected API endpoints.

### Project management

- Create, read, update and delete projects.
- Manage project descriptions and statuses.
- Set project priorities: Low, Medium or High.
- Search projects by name.
- Filter projects by status.
- Paginate project results.

### Database

- PostgreSQL database.
- Database schema versioning with Flyway.
- JPA / Hibernate for persistence.
- Separate development and production configuration profiles.

## Tech stack

| Area                 | Technologies                                 |
| -------------------- | -------------------------------------------- |
| Backend              | Java 21, Spring Boot 4.2                     |
| API                  | Spring MVC, REST, Bean Validation            |
| Security             | Spring Security, JWT                         |
| Persistence          | Spring Data JPA, Hibernate                   |
| Database             | PostgreSQL                                   |
| Migrations           | Flyway                                       |
| Frontend             | React, TypeScript, Vite                      |
| Routing              | React Router                                 |
| Backend testing      | JUnit 5, Mockito, Spring Boot Test           |
| Frontend testing     | Vitest, Testing Library, MSW                 |
| Code quality         | SonarQube                                    |
| Containers           | Docker, Docker Compose, Nginx                |
| CI/CD                | GitHub Actions                               |
| Container registries | GitHub Container Registry (GHCR), Amazon ECR |

## Architecture

The project follows a separated frontend/backend architecture.

```text
project-manager/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── ...
│   │   │   └── resources/
│   │   │       └── db/migration/
│   │   └── test/
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   └── Dockerfile
│
├── compose.yaml
└── README.md
```

### Backend

The backend exposes REST endpoints and handles:

- Authentication and authorization.
- Business logic.
- Input validation.
- Project management.
- Database persistence.
- Error handling.

### Frontend

The React application provides:

- Login and authentication state management.
- Communication with the REST API.
- Project listing and management.
- Search, filtering and pagination.
- Form validation and error handling.

### Database

PostgreSQL stores user and project information.

Flyway manages database schema changes through versioned SQL migrations. Hibernate validates the database schema against the application entities.

## Running the application locally

### Prerequisites

- Docker Desktop
- Docker Compose

### Start the application

Clone the repository:

```bash
git clone https://github.com/JulienLay/project-manager.git
cd project-manager
```

Create your local environment file:

```bash
# Git Bash / Linux / macOS
cp .env.example .env

# Windows Command Prompt
copy .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Edit `.env` and replace the example values with your own database password and JWT secret.

Build and start the services:

```bash
docker compose up -d --build
```

Check the containers:

```bash
docker compose ps
```

The database is initialized automatically on first startup. When run on a separate machine, each installation creates its own PostgreSQL container and data volume. The database starts empty on the first startup.

### Access the application

| Service  | URL                   |
| -------- | --------------------- |
| Frontend | http://localhost:5173 |
| Backend  | http://localhost:8080 |

The application uses PostgreSQL internally through Docker Compose.

### Stop the application

Stop the containers without deleting them:

```bash
docker compose stop
```

Stop and remove the containers and network:

```bash
docker compose down
```

The PostgreSQL data volume is preserved when using `docker compose down` without the `-v` option.

## Testing

### Backend

Run the backend tests from the `backend` directory:

```bash
./mvnw clean test
```

The backend test suite includes:

- Unit tests.
- Service and controller tests.
- Security-related tests.
- REST API tests.

### Frontend

Run the frontend tests from the `frontend` directory:

```bash
npm install
npm test
```

Create a production build:

```bash
npm run build
```

The frontend test suite uses Vitest, React Testing Library and MSW.

## Code quality

SonarQube is used to analyse code quality and monitor:

- Code coverage.
- Code duplication.
- Reliability issues.
- Security issues.

## CI/CD

GitHub Actions automates project verification on every push to the `main` branch.

The CI pipeline includes:

- Backend tests and build.
- Frontend tests and build.

Docker image publishing is handled separately through a manual workflow trigger on the `main` branch.

The publishing process includes:

- Building backend and frontend Docker images.
- Publishing images to GitHub Container Registry (GHCR) and Amazon ECR.
- Tagging images with `latest` and the corresponding commit SHA.

AWS authentication in the GitHub Actions workflow uses OpenID Connect (OIDC), avoiding long-lived AWS access keys in GitHub repository secrets.

**Note:** AWS ECR is used as a container image registry. The application is not currently deployed to AWS.

## Project goals

This project is also a practical learning environment focused on:

- Backend development with Java and Spring Boot.
- REST API design and security.
- Relational database management and migrations.
- Automated testing and code quality.
- Frontend/backend integration.
- Containerization and CI/CD practices.

## Author

**Julien Lay**

Backend Java Developer

GitHub: [JulienLay](https://github.com/JulienLay)
