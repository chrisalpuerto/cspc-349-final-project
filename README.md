# StudySync - CPSC 349 Final Project
## AUTHORS: Christopher Alpuerto, Andrew Garcia

StudySync is a personal and collaborative study-planning web application. It is intended to help students organize assignments, exams, deadlines, study sessions, and academic goals in one place.

The project proposal and team information are available in [CPSC 349 - Team and Proposal.pdf](docs/CPSC%20349%20-%20Team%20and%20Proposal.pdf).

## Getting Started

Clone the repository and enter the project directory:

```bash
git clone https://github.com/chrisalpuerto/cspc-349-final-project.git
cd cspc-349-final-project
```

### Run with npm

Install the root and client dependencies, then start the React development server:

```bash
npm install
cd client
npm install
npm run dev
```

The client is available at `http://localhost:5173`. To run the JavaScript API locally, create `server/.env` with a database connection and JWT secret, install its dependencies, and start it in a second terminal:

```bash
cd server/js-server
npm install
node server.js
```

The API listens on `http://localhost:8080`. A PostgreSQL database with the schema in `server/db/init/` must be running, and `server/.env` should contain `DATABASE_URL` and `JWT_SECRET`.

### Run with Docker Compose

Docker Desktop (or Docker Engine with the Compose plugin) must be installed and running. From the project root, set a JWT secret and start the frontend, API, and PostgreSQL services:

```bash
export JWT_SECRET="replace-with-a-long-random-secret"
docker compose up --build
```

Open `http://localhost:5173` after the services become healthy. The API health check is available at `http://localhost:8080/health`. Stop the services with `Ctrl+C`, or use `docker compose down` from another terminal. See the [Docker server guide](docs/docker-server-docs/README.md) for persistent volumes, troubleshooting, and production notes.

## Phase 2: React Client

The `client` folder contains the React and JavaScript application.

Run it from the client folder:

```bash
cd client
npm install
npm run dev
```

Or run it from the project root using the root development script:

```bash
npm install
npm run dev
```

## Phase 1 (Pre Phase 2)

Run HTML shortcut:

1. Install dependencies

```
npm install
```

2. cd -> phase-1-html and run npm html shortcut scripts (starts HTML server and opens up landing page)

```
npm run html
```

this function runs:

```
http-server . -p 8000 -o /landing-page.html
```

which is in the package.json scripts section.

## Phase 1: HTML and CSS Pages

For the first milestone, the main goal is to create the planned pages and their layouts using HTML and CSS. The pages do not need to have complete application functionality yet. This phase should focus on page structure, navigation, styling, and a consistent responsive design.

The initial pages described in the proposal are:

- Home / Landing Page
- Calendar / Event Details Page
- View / Edit Event Details Page

## Possible Technology Stacks

For class purposes, the project can be built with any of the following approaches:

- Plain HTML and CSS - the simplest option for completing the first milestone.
- React - useful if we want to organize the interface into reusable components and add interactivity later.
- Next.js - useful if we want a complete React framework with routing and room to expand the application.

Regardless of the stack selected, the first phase should prioritize completing the required page designs in HTML and CSS before adding advanced features or backend functionality.
