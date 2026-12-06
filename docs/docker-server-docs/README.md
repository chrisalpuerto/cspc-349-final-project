# StudySync Docker, Database, and API Guide

StudySync now runs as a three-service Docker Compose application:

- A React/Vite frontend
- A JavaScript/Express API server
- A PostgreSQL database

This guide explains what was added, why the new architecture matters, how to install Docker and start the complete application from scratch, how the database is initialized, which API endpoints are available, and what the frontend still needs to migrate from local-only storage to the server.

## Architecture

```mermaid
flowchart LR
    Browser[Browser] -->|localhost:5173| Frontend[React build + Nginx container]
    Frontend -.->|future API requests| Server[Express API container]
    Server -->|db:5432| Database[(PostgreSQL container)]
    Database --> Volume[(postgres_data volume)]
```

Docker Compose creates a private network for the services. Inside that network, the API reaches PostgreSQL using the hostname `db`. From the host computer, the published ports are:

| Service | Container technology | Host address |
|---|---|---|
| `frontend` | React static build served by Nginx Alpine | `http://localhost:5173` |
| `server` | Node 22 Alpine and Express | `http://localhost:8080` |
| `db` | PostgreSQL 17 Alpine | `localhost:5432` |

The frontend and backend are both containerized, but the current frontend has not yet been connected to the API. It still uses browser `localStorage` for events, and its login page does not yet submit credentials to the server. The migration path is described later in this guide.

## What Docker adds

The repository now includes:

- `client/Dockerfile` for the React/Vite frontend
- `server/js-server/Dockerfile` for the Express API
- `docker-compose.yaml` for starting and networking the entire stack
- PostgreSQL initialization scripts in `server/db/init/`
- A named volume called `postgres_data` for durable database storage
- A database health check so the API waits until PostgreSQL is ready

The API image installs production dependencies with `npm ci --omit=dev`, clears npm's cache, drops to the non-root `node` user, and starts `server.js` on port `8080`. The frontend uses a multi-stage build: Node and Vite compile the React application in the temporary build stage, then only the generated static files are copied into the small Nginx runtime image. Node, npm, source files, and development dependencies are not included in the final frontend image.

The optimized containers do not bind-mount source code. Source changes therefore require an image rebuild. This trades development hot reload for smaller, more reproducible runtime images. Developers who need Vite hot reload can still run the client directly outside the optimized Compose runtime.

### Image-size verification

Clean local builds produced these Docker image sizes:

| Image | Original | Optimized | Reduction |
|---|---:|---:|---:|
| Frontend | 434 MB | 92.2 MB | About 79% |
| API server | 364 MB | 247 MB | About 32% |

Exact sizes can vary slightly by computer architecture and upstream base-image release. The frontend reduction comes from discarding the Node/Vite build stage and retaining only Nginx plus approximately 328 KB of compiled application files. The API reduction comes from using Node Alpine, installing production dependencies only, clearing npm's cache, and copying only runtime source files.

The optimized API was also verified to run as the non-root `node` user. Clean, no-cache builds passed frontend compilation, API dependency installation, SPA fallback routing, database connectivity, bcrypt signup/login, and JWT verification.

## Why this matters

Without containers, each developer must independently install compatible versions of Node.js, npm, PostgreSQL, and supporting libraries. Differences between those environments can lead to code working on one computer but failing on another.

Docker provides:

- **Reproducible environments:** the project defines its Node and PostgreSQL versions.
- **Service isolation:** frontend, API, and database dependencies stay in separate containers.
- **Consistent networking:** Compose gives services stable names such as `db`.
- **Ordered startup:** the API waits for the PostgreSQL health check.
- **Persistent data:** the named volume keeps database records when containers restart.
- **Simpler onboarding:** a new developer can start the stack with one Compose command.
- **Closer development/production parity:** the application is tested as cooperating network services instead of one local process.

Docker does not replace application security or production operations. The database credentials in `docker-compose.yaml` are development credentials. A production deployment should use managed secrets, restricted network access, TLS, backups, and production-oriented frontend hosting.

## Install Docker from scratch

Docker Compose requires a running Docker daemon. Docker Desktop is the simplest installation for macOS and Windows because it includes the daemon, Docker CLI, and Docker Compose. Linux users can install Docker Desktop or Docker Engine with the Compose plugin.

Use Docker's official installation instructions:

- [Get Docker](https://docs.docker.com/get-docker/)
- [Install Docker Desktop on macOS](https://docs.docker.com/desktop/setup/install/mac-install/)
- [Install Docker Desktop on Windows](https://docs.docker.com/desktop/setup/install/windows-install/)
- [Install Docker Engine on Linux](https://docs.docker.com/engine/install/)
- [Install the Docker Compose plugin](https://docs.docker.com/compose/install/)

### macOS or Windows

1. Install Docker Desktop using the official instructions.
2. Open Docker Desktop.
3. Wait until Docker reports that the engine is running.
4. Keep Docker Desktop running while using the project.

### Linux with Docker Engine

Follow the official instructions for the Linux distribution, including installation of the Compose plugin. Start and enable the daemon where `systemd` is available:

```bash
sudo systemctl enable --now docker
```

Running Docker without `sudo` requires Docker's optional Linux post-install configuration. Membership in the `docker` group grants high privileges, so review Docker's security guidance before enabling it.

### Verify the installation

Run:

```bash
docker version
docker compose version
docker info
docker run --rm hello-world
```

`docker info` must connect to the daemon successfully. If it reports that it cannot connect, start Docker Desktop or the Linux Docker service before continuing.

## Get the project

Clone the repository and enter its root directory:

```bash
git clone https://github.com/chrisalpuerto/cspc-349-final-project.git
cd cspc-349-final-project
```

All Compose commands in this guide must be run from the repository root, where `docker-compose.yaml` is located.

## Configure the JWT secret

Copy the root environment template:

```bash
cp .env.example .env
```

Generate a random secret on a system with OpenSSL:

```bash
openssl rand -base64 32
```

Place the generated value in the root `.env` file:

```env
JWT_SECRET=replace-this-with-the-generated-value
```

Use a long, random value. Do not use a predictable classroom example, share the secret, expose it to the frontend, or commit `.env` to Git.

`JWT_SECRET` is not itself a user token. It is the server-only signing key used to create and verify the individual JWT returned after each successful login. Do not generate a token during the Docker image build and do not embed the signing secret in either Dockerfile. Build artifacts may be cached, shared, or published; runtime environment injection keeps the secret outside the image. For this locally run class project, generating one development secret in `.env` and keeping it stable across container restarts is sufficient.

The variable follows one name through the full stack:

```text
root .env: JWT_SECRET
        ↓
Docker Compose: ${JWT_SECRET}
        ↓
API container: process.env.JWT_SECRET
```

The server uses this secret to sign login tokens and verify the bearer tokens supplied to protected event endpoints. Changing it invalidates previously issued tokens.

The database connection string is already configured for the development stack:

```text
postgresql://studysync:dev_password@db:5432/studysync
```

The hostname is `db`, not `localhost`, because the API connects to PostgreSQL through the Compose network.

## Build and start the complete application

### 1. Validate the Compose file

```bash
docker compose config --quiet
```

No output means the Compose configuration is valid. The Compose file can still be inspected, stopped, or removed when `JWT_SECRET` is absent, but the API itself intentionally refuses to start until the secret is configured.

### 2. Build the frontend and API images

```bash
docker compose build
```

The first build downloads base images and installs dependencies, so it can take several minutes. Later builds reuse Docker's cache when the relevant files have not changed.

### 3. Start all services

```bash
docker compose up -d
```

The `-d` option runs the services in the background. A shorter first-run workflow is also valid:

```bash
docker compose up --build -d
```

Compose will:

1. Start PostgreSQL.
2. Wait for `pg_isready` to report that PostgreSQL is healthy.
3. Start the Express API.
4. Start the Nginx frontend.

### 4. Check service status

```bash
docker compose ps
```

The expected services are `frontend`, `server`, and `db`. PostgreSQL should report `healthy`.

### 5. Verify the application

Open the frontend:

```text
http://localhost:5173
```

Check the API:

```bash
curl http://localhost:8080/health
curl http://localhost:8080/check-db
```

Expected responses include:

```json
{"status":"healthy"}
```

```json
{
  "status": "db is connected",
  "schema": {
    "schema_exists": true,
    "table_exists": true
  }
}
```

## Database initialization and persistence

PostgreSQL mounts the SQL files under `server/db/init/` into `/docker-entrypoint-initdb.d`:

| Migration | Purpose |
|---|---|
| `001_schema.sql` | Creates the `app` schema and `app.users` table |
| `002_events.sql` | Creates `app.events` and its user/date index |

The events table stores:

- The owning user's ID
- Title and optional course
- Event type
- Date and optional time
- Optional description
- Completion state
- Creation and update timestamps

Initialization scripts run automatically only when PostgreSQL creates an empty data directory. They do not rerun every time the container starts.

The `postgres_data` named volume preserves users and events when containers are stopped or recreated. To stop containers without deleting data:

```bash
docker compose down
```

To deliberately delete the development database and initialize it again from all SQL files:

```bash
docker compose down -v
docker compose up --build -d
```

The `-v` operation permanently removes the Compose database volume. Do not use it when the data needs to be retained.

When adding a migration after a volume has already been initialized, either apply that migration manually with `psql`, use a migration tool, or recreate the development volume if losing its data is acceptable.

## Day-to-day Docker commands

Start existing containers:

```bash
docker compose up -d
```

Rebuild after dependency, Dockerfile, frontend-source, or copied server-source changes:

```bash
docker compose up --build -d
```

Follow all logs:

```bash
docker compose logs -f
```

Follow one service:

```bash
docker compose logs -f server
docker compose logs -f frontend
docker compose logs -f db
```

Restart one service:

```bash
docker compose restart server
```

Stop the stack while retaining database data:

```bash
docker compose down
```

## API overview

The API base address from the host is:

```text
http://localhost:8080
```

Requests and responses use JSON unless an endpoint returns no content. Event endpoints are protected by JWT authentication.

### Service endpoints

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| `GET` | `/health` | No | Confirms that the Express process is responding |
| `GET` | `/check-db` | No | Pings PostgreSQL and confirms that the initial `app.users` structure exists |

### Authentication endpoints

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| `POST` | `/auth/sign-up` | No | Creates a user and securely hashes the submitted password with bcrypt |
| `POST` | `/auth/login` | No | Validates username/password credentials and returns a one-hour JWT |

Sign-up accepts:

```json
{
  "username": "student",
  "email": "student@example.com",
  "password": "a-secure-password"
}
```

`username` and `password` are required. `email` is optional in the current API and database schema. Duplicate usernames or emails return `409 Conflict`.

Login accepts:

```json
{
  "username": "student",
  "password": "a-secure-password"
}
```

A successful login returns safe user fields and a token. The password hash is never returned. Protected requests send the token in this header:

```http
Authorization: Bearer <token>
```

### Event endpoints

Every event query is restricted by the `userId` from the verified JWT. The API does not trust a client-supplied `user_id`, which prevents one user from reading or changing another user's events.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/events?start=YYYY-MM-DD&end=YYYY-MM-DD` | Lists the authenticated user's events in an inclusive date range |
| `GET` | `/events/:id` | Gets one event owned by the authenticated user |
| `POST` | `/events` | Creates an event for the authenticated user |
| `PATCH` | `/events/:id` | Updates supplied fields on an owned event |
| `DELETE` | `/events/:id` | Deletes an owned event and returns `204 No Content` |

Event input uses the same shape as the current frontend:

```json
{
  "title": "CPSC 349 Project",
  "course": "CPSC 349",
  "type": "assignment",
  "date": "2026-12-10",
  "time": "14:30",
  "description": "Finish the API"
}
```

`title` and `date` are required. `time`, `course`, and `description` are optional. Supported event types are:

- `assignment`
- `exam`
- `study`
- `personal`
- `holiday`

The `PATCH` endpoint also accepts a Boolean `completed` field. Dates use `YYYY-MM-DD`, and nonempty times use `HH:MM` in 24-hour format.

Common response statuses include:

| Status | Meaning |
|---|---|
| `200` | Successful read, login, or update |
| `201` | User or event created |
| `204` | Event deleted successfully |
| `400` | Missing or invalid request data |
| `401` | Missing, invalid, expired, or incorrect authentication |
| `404` | Event does not exist for the authenticated user |
| `409` | Username or email already exists |
| `500` | Server, configuration, or database error |

## Frontend migration to the API

The React application currently works as a client-only prototype. Docker runs it alongside the server, but the following sections still need to move to server-backed behavior.

### 1. Add one API boundary

Create a small frontend API module responsible for the server base URL, JSON requests, error handling, and bearer-token headers. Components and pages should call that module rather than scattering network logic throughout the UI.

The frontend can connect using either:

- An Nginx reverse-proxy location that forwards an API prefix to the `server` Compose service, or
- A browser-visible API base URL such as `http://localhost:8080`, paired with an explicit server CORS policy

Choose one approach and configure it centrally. The current Express server does not yet enable CORS middleware, even though the package is installed, so direct cross-origin browser requests require either that configuration or a frontend proxy.

### 2. Migrate the login page

`client/src/pages/LoginPage.jsx` is currently presentation-only and uses email-oriented fields. The API authenticates by `username` and `password`.

The login/register form should be aligned with the API contract:

- Login sends `username` and `password` to `/auth/login`.
- Registration sends `username`, `password`, and optional `email` to `/auth/sign-up`.
- Successful login stores the returned user and token in a central authentication state.
- Logout clears that state.
- Protected pages redirect or show a login state after a `401` response.

Token persistence is a security decision. For this project, keep token handling centralized and avoid exposing it unnecessarily. If browser storage is used for persistence, understand that JavaScript-accessible storage can be read by injected scripts.

### 3. Replace local event storage

`client/src/utils/eventStorage.js` currently reads and writes the `studysync-events` key in `localStorage`. Replace those operations with API calls:

| Current client operation | Server endpoint |
|---|---|
| `getEvents()` | `GET /events?start=...&end=...` |
| `getEvent(id)` | `GET /events/:id` |
| `addEvent(data)` | `POST /events` |
| `updateEvent(id, data)` | `PATCH /events/:id` |
| `deleteEvent(id)` | `DELETE /events/:id` |

The API already returns fields named to match the frontend event shape: `id`, `title`, `course`, `type`, `date`, `time`, `description`, and `completed`.

### 4. Update the event pages for asynchronous data

The current storage functions return immediately. Network requests are asynchronous, so these areas need loading, success, empty, and error states:

- `CalendarPage.jsx` should request the visible month's start/end range and reload after creation.
- `EventPage.jsx` should fetch the route ID and call the delete endpoint.
- `EditEventPage.jsx` should fetch the event and submit a patch.
- `AddEventModal.jsx` should submit event data and wait for the created event.

All of these protected calls must include the bearer token supplied by the authentication state.

### 5. Preserve the existing UI contract

The client can keep its existing event form and display components because the API deliberately uses the same field names and event types. The main migration is changing the source of truth from one browser's `localStorage` to PostgreSQL through authenticated HTTP requests.

Once migrated, events will:

- Persist independently of one browser's storage
- Follow the signed-in user across sessions and devices
- Remain isolated from other users
- Be validated by the API before reaching PostgreSQL

## Troubleshooting

### Docker daemon is unavailable

If commands report that they cannot connect to the Docker daemon, open Docker Desktop or start Docker Engine:

```bash
sudo systemctl start docker
```

### `JWT_SECRET` is missing

Confirm that `.env` exists beside `docker-compose.yaml` and contains a nonempty value:

```env
JWT_SECRET=your-random-secret
```

Then recreate the API container:

```bash
docker compose up -d --force-recreate server
```

### A port is already in use

The stack publishes ports `5173`, `8080`, and `5432`. Stop the process or container already using the conflicting port, or intentionally change the host side of the corresponding Compose port mapping.

### A new SQL migration did not run

Initialization scripts only run when PostgreSQL creates a new data directory. Apply the migration manually or recreate the development volume with `docker compose down -v` if deleting its data is safe.

### Inspect API or database failures

```bash
docker compose logs server
docker compose logs db
```

For continuous output:

```bash
docker compose logs -f server db
```

### Confirm the API can see PostgreSQL

```bash
curl http://localhost:8080/check-db
```

If the database container is still starting, inspect `docker compose ps` and wait for the `healthy` status.
