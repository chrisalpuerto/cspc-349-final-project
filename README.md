# StudySync - CPSC 349 Final Project
## AUTHORS: Christopher Alpuerto, Andrew Garcia

StudySync is a personal and collaborative study-planning web application. It is intended to help students organize assignments, exams, deadlines, study sessions, and academic goals in one place.

The project proposal and team information are available in [CPSC 349 - Team and Proposal.pdf](docs/CPSC%20349%20-%20Team%20and%20Proposal.pdf).

## Phase 2: React Client

The `client` folder contains the React and JavaScript application.

Run it from the client foldercd client  
npm install  
npm run dev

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
