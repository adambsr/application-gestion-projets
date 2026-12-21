# Application de gestion de projets

Individual Cross Platform course mini-project built with React, TypeScript and Vite. The application uses the Context API and the public JSONPlaceholder REST API.

## Getting started

Install a Node.js version supported by Vite, then run:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To build the application or run ESLint, use the following commands.

```sh
npm run build
npm run lint
```

## Features

- **Home** (`/`) shows only projects belonging to the default connected user (ID 1).
- **Users** (`/users`) manages users. The default connected user cannot be deleted.
- **Projects** (`/projects`) manages projects and their members without duplicate memberships.
- **Project details** (`/projects/:id`) lists members and supports task creation, editing, deletion, assignment and completion.
- **Tasks** (`/tasks`) lists the same shared tasks, their project, assignee and status.
- Removing a member unassigns their tasks in that project. Deleting a user removes all their memberships and assignments. Deleting a project removes all its tasks.

## React Context and REST API

The three providers in `src/main.tsx` wrap the entire application. Each uses `useState` for shared data and `useEffect` for initial loading. Components read and update this data through `useContext` hooks. The requests are implemented using `fetch` and `async/await` in `src/services`.

| App data | JSONPlaceholder resource |
| --- | --- |
| Users | `/users` |
| Projects | `/posts` (first 3 posts) |
| Tasks | `/todos` (first 6 todos) |

A post's title and body become the project name and description, and its original user ID becomes its first member. Since the API has no task-to-project relationship, todos 1–2 are mapped to project 1, todos 3–4 to project 2, and todos 5–6 to project 3. Each initial task keeps its API assignee only if that person is a member of the mapped project. Tasks load after users and projects are available.

The API-backed records support GET, POST, PATCH and DELETE simulation. Membership changes use PATCH with a custom `memberIds` property. Tasks also use a custom `projectId` field when created.

## JSONPlaceholder limitations

JSONPlaceholder simulates successful writes without storing them. Newly created records use the POST response and a progressively increasing numeric ID in Context. The original IDs loaded from the API are tracked separately with `useRef`; only these IDs receive subsequent PATCH or DELETE requests. Edits and deletions of newly created records are handled locally.

Changes remain available when navigating between pages. Reloading the browser resets the application to the mock API's original data. There is no backend, database or authentication.

Relationship operations wait for the required API confirmations before updating the Context arrays. If a request fails, an error message is displayed so the operation can be retried. While a request is pending, mutation controls are disabled across the app.

The existing Fast Refresh lint rule reports files that export both providers and their Context hooks, plus the shadcn button file. The project retains this course-friendly structure.
