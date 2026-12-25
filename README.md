# Bug Tracker

Small teams lose track of bugs in chats and spreadsheets. This app keeps them in one place: group bugs into projects, set their status and priority, assign them, and discuss them in comments. People log in, and their role decides what they can see and do.

## Features

- Register, log in and log out, with three roles: admin, developer and reporter
- Projects with members, and issue keys such as `SHOP-1`
- Report, edit, assign and delete bugs, with status and priority
- Search, filters (including "Assigned to me"), sorting and pagination
- Comments on each bug
- Dashboard with totals, counts by status and priority, and the newest bugs
- User management for admins
- Validation messages under each field, and clear loading, empty and error states

## Technologies

| Part | Used |
| --- | --- |
| Frontend | React, React Router, Axios, Vite, plain CSS |
| Backend | Node.js, Express, Mongoose, Zod |
| Database | MongoDB |
| Login and security | JSON Web Tokens in an httpOnly cookie, bcrypt, rate limiting |
| Tests | Jest, Supertest, mongodb-memory-server, Node's test runner |

## Screenshots

| Dashboard | Bug list |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Bug list with search and filters](docs/screenshots/bug-list.png) |
| **Bug details** | **Projects** |
| ![Bug details](docs/screenshots/bug-details.png) | ![Projects page](docs/screenshots/projects.png) |

## Requirements

- Node.js 24, or 22.12 or later
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup

```sh
cd server
npm install
cp .env.example .env

cd ../client
npm install
```

`server/.env` holds the settings:

| Variable | Purpose | Example |
| --- | --- | --- |
| `PORT` | Port of the API | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/bugtrack` |
| `CLIENT_ORIGIN` | Browser origin allowed by CORS | `http://localhost:5173` |
| `JWT_SECRET` | Signs login tokens, at least 32 characters | See below |
| `SEED_PASSWORD` | Password for the demo accounts, only used by the seed | Your choice, 8 characters or more |
| `NODE_ENV` | Set to `production` when deployed. The server then also serves the built client, and the login cookie needs HTTPS | |

Generate a value for `JWT_SECRET`, and never commit it:

```sh
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

If you change `PORT`, change the proxy target in `client/vite.config.js` too.

## Run

First set `JWT_SECRET` and `SEED_PASSWORD` in `server/.env`. Then add 5 demo accounts, 2 projects and 12 sample bugs:

```sh
cd server
npm run seed
```

This is the quickest way to try the app, because a newly registered user belongs to no project and cannot report bugs yet. The seed never deletes data, and it skips samples that already exist. Do not run it on a public server, because the demo accounts include an admin.

Start the API and the client in two terminals:

```sh
cd server
npm run dev
```

```sh
cd client
npm run dev
```

Then open http://localhost:5173 and log in as `admin@example.com` with your `SEED_PASSWORD`.

## Accounts and roles

Anyone can register, and every new account starts as a reporter. To create the first admin, register in the app and then run:

```sh
cd server
npm run make-admin -- you@example.com
```

Admins change other people's roles on the Users page. After seeding, you can also log in as `admin@example.com`, `daniel@example.com` (developer) or `priya@example.com` (reporter) with your `SEED_PASSWORD`.

| | Admin | Developer | Reporter |
| --- | --- | --- | --- |
| See projects | All | Where they are a member | Where they are a member |
| Create, edit and archive projects, manage members | Yes | No | No |
| See bugs | All | In their projects, assigned to or reported by them | In their projects, assigned to or reported by them |
| Report bugs | In any active project | No | In their active projects |
| Change status | Yes | On bugs assigned to them | No |
| Edit, assign and delete bugs | Yes | No | No |
| Comment | Yes | On bugs they can see | On bugs they can see |
| Delete comments | All | Their own | Their own |
| Manage users | Yes | No | No |

The API enforces these rules. The client only hides what a user cannot do.

## Projects and issue keys

Every new bug belongs to a project and gets a key such as `SHOP-1`. Numbers count up separately in each project and are never reused. They come from an atomic counter, so bugs created at the same moment cannot get the same number.

- A project's key cannot change, and a bug cannot move to another project, so issue keys stay valid.
- Bugs can be assigned to admins and to developers who are members of the project.
- Removing a member also removes their access to the project's bugs. They cannot be removed while they have unfinished bugs in it.
- In the same way, an admin cannot deactivate someone or make them a reporter while they have unfinished bugs, or make an admin a developer while they have unfinished bugs outside their projects.
- An unfinished bug cannot be edited or reopened while it is assigned to someone who can no longer work on it. It can still be closed and commented on.
- Archiving keeps a project and its bugs, and only stops new bugs. It can be undone.

Bugs saved before projects existed keep working without one. An admin can choose a project for them on the edit page, once. Running the seed again moves older sample bugs into the demo projects.

### Bugs from before accounts existed

Older versions stored typed names for reporters, assignees and comment authors. Those bugs are not deleted, but only admins can see them, they show "Unknown user", and they may not be editable. Use a new database name in `MONGO_URI` to start clean.

## Test and build

```sh
cd server
npm test
```

The tests use an in-memory MongoDB, so they never touch your data. The first run may download a MongoDB binary. One test checks the built client, and is skipped until you have run the client build below.

```sh
cd client
npm test
npm run build
```

The client tests use Node's built-in test runner and cover small helpers, such as the page checks of the bug list.

## Deploy to Render

The app runs as one Render web service. With `NODE_ENV=production`, Express serves the built client from `client/dist` and sends every page that is not under `/api` to `index.html`. Unknown `/api` routes still return the JSON 404.

Create a web service from this repository, leave the root directory empty, and set:

| Setting | Value |
| --- | --- |
| Runtime | Node |
| Build command | `cd client && npm ci --include=dev && npm run build && cd ../server && npm ci --omit=dev` |
| Start command | `cd server && npm start` |

`--include=dev` is needed because Vite is a dev dependency, and npm skips dev dependencies when `NODE_ENV` is `production`.

Add these environment variables to the service: `NODE_ENV=production`, `MONGO_URI` (for example a MongoDB Atlas connection string), and `JWT_SECRET`. Render sets `PORT` itself. `CLIENT_ORIGIN` is not needed, because the client and the API share one origin.

If the client was not built, every page returns a 404 error.

Before opening the app to the public, set Express's `trust proxy`. Until then, all visitors behind Render's proxy count as one, so 10 failed logins by anyone block everyone from logging in for 15 minutes.

The build and production mode were tested locally, but not on Render itself.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API and database state |
| POST | `/api/auth/register` | Create an account and log in: `{ "name", "email", "password" }` |
| POST | `/api/auth/login` | Log in: `{ "email", "password" }` |
| POST | `/api/auth/logout` | Log out |
| GET | `/api/auth/me` | The logged-in user |
| GET | `/api/users` | List users (admin) |
| PATCH | `/api/users/:id` | Change `role` or `isActive` (admin) |
| GET | `/api/projects` | List the projects the user may see |
| GET | `/api/projects/:id` | Get one project with its members |
| POST | `/api/projects` | Create a project (admin): `{ "name", "key", "description" }` |
| PATCH | `/api/projects/:id` | Change `name`, `description` or `status` (admin) |
| DELETE | `/api/projects/:id` | Archive a project (admin) |
| POST | `/api/projects/:id/members` | Add a member (admin): `{ "userId" }` |
| DELETE | `/api/projects/:id/members/:userId` | Remove a member (admin) |
| GET | `/api/stats` | Total, counts by status and priority, 5 newest bugs |
| GET | `/api/bugs` | List bugs (see below) |
| POST | `/api/bugs` | Create a bug in a `project` |
| GET | `/api/bugs/:id` | Get one bug with its comments |
| PUT | `/api/bugs/:id` | Update a bug; fields left out keep their value |
| DELETE | `/api/bugs/:id` | Delete a bug |
| PATCH | `/api/bugs/:id/status` | Change the status: `{ "status": "resolved" }` |
| POST | `/api/bugs/:id/comments` | Add a comment: `{ "text": "…" }` |
| DELETE | `/api/bugs/:id/comments/:commentId` | Delete a comment |

Everything except `/api/health` and `/api/auth` needs a login. Lists and counts only include bugs the user may see.

Logging in sets an HttpOnly cookie that lasts 24 hours, so page scripts can never read the token.

Query parameters of `GET /api/bugs`:

| Name | Values |
| --- | --- |
| `q` | Text to find in the title, description or issue key |
| `project` | A project ID |
| `status` | `open`, `in_progress`, `resolved`, `closed` |
| `priority` | `low`, `medium`, `high`, `critical` |
| `assignedToMe` | `true` for only the bugs assigned to the logged-in user, `false` (default) for all |
| `sort` | `newest` (default), `oldest`, `updated`, `priority` |
| `page` | From 1 (default 1) |
| `limit` | 1 to 100 (default 10) |

Filters only narrow the bugs the user may see. With `assignedToMe=true`, a developer still sees only bugs in their projects, and a reporter gets an empty list, because reporters are never assigned bugs.

The list leaves out comments. It returns `{ bugs, total, page, limit, totalPages }`.

Errors always look like this, with `errors` empty when no single field is at fault:

```json
{ "message": "Some fields are invalid", "errors": { "title": "Title is required" } }
```

Status codes: 400 for invalid data or a bad ID, 401 when not logged in, 403 when not allowed, 404 when something is not found or not visible to the user, 409 for an email or project key that is already used, or for removing, deactivating or demoting someone whose unfinished bugs must be reassigned first, 413 for a request body over 100 KB, 429 after too many login attempts, and 500 for server errors.

## Architecture

The app has three parts: a React client, an Express REST API and a MongoDB database. The client never talks to the database directly.

```
Browser (React)  -- /api, JSON + login cookie -->  Express API  -- Mongoose -->  MongoDB
```

A request, such as changing a bug's status, goes through these steps:

1. A React component calls a function in `client/src/api/`, which sends the request with Axios. The browser adds the login cookie.
2. The API checks the cookie and loads the user from the database, so role changes and deactivation apply at once.
3. The route passes the request to a controller. Role checks run in the route or the controller, and queries only find bugs and projects the user may see.
4. The Mongoose model validates the data and saves it to MongoDB. Accounts and projects are also checked with Zod before they reach the controller.
5. The API answers with JSON. All errors go through one error handler, so the client can show them in the same way everywhere.

In development, Vite serves the client on port 5173 and passes `/api` requests to Express on port 5000. In production, Express serves both the built client and the API.

## Project structure

```
server/src/
  config/       Environment and database connection
  models/       Bug, project, counter and user schemas
  controllers/  Request handlers
  routes/       URL to controller mapping
  middleware/   Login, roles, validation and error handling
  validators/   Zod schemas for accounts and projects
  services/     Issue key numbering
  utils/        Permissions, sessions, query parsing
  scripts/      make-admin
  seed/         Sample data
  app.js        Express app, imported by the tests
  server.js     Connects to MongoDB and starts the app
client/src/
  api/          All API calls
  context/      The logged-in user
  hooks/        Loading and submitting data
  components/   Reusable UI
  pages/        One component per route
  styles/       Plain CSS
```

## Known limitations

- Email addresses are not verified, and there is no password reset or password change.
- Logging out clears the cookie, but a copied token stays valid for up to 24 hours unless an admin deactivates the account.
- Login attempts are counted in memory, per server and IP address. Behind a hosting proxy, all visitors currently share one limit (see Deploy to Render).
- The login cookie is only sent within one site, so hosting the client and the API on separate domains, such as Vercel and Render, does not work without changes.
- Roles apply to the whole app. A person cannot have a different role in each project.
- Bugs in an archived project can still be edited and commented on.
- If two people edit the same bug at once, the last save wins.
- Search scans every bug, which is fine for thousands of bugs but not for millions.
- Comments cannot be edited. They are stored inside the bug, which MongoDB limits to 16 MB.
- There are no attachments, notifications or change history.
- Form fields are validated by the API on submit, not while typing.
- The client only has tests for small helpers, not for its pages and components.
- Bugs saved earlier with more than 5000 characters in "Steps to reproduce" must be shortened before they can be edited or change status. Comments still work.

## AI development experience

I used more than one AI tool:

- **ChatGPT:** the project plan.
- **Claude:** most of the first working version, including login and the dashboard, and help with this README.
- **Code0 (CodeZero) in VS Code:** adding features, fixing a validation gap, testing and debugging, as described below. Code0 was connected to Claude as its AI provider.

### Tasks done with Code0

**1. Serve the React build from Express**

- How Code0 helped: changed `server/src/app.js` so that one server can run the API and the built client in production, while unknown `/api` routes still return a JSON 404. It also added a test and deployment steps.
- What I verified: I read the change in `server/src/app.js`.
- Outcome: merged. It has not been tried on Render itself.

**2. Limit the length of "Steps to reproduce"**

- How Code0 helped: added a 5000 character limit to the Bug model and a test for both sides of the limit. It also warned that older, longer bugs could no longer be saved.
- What I verified: I checked the test result: all 83 tests passed, including the new one for 5000 and 5001 characters.
- Outcome: longer text is now rejected with a clear message.

**3. Add the "Assigned to me" filter**

- How Code0 helped: added the filter to `GET /api/bugs`, the checkbox, the API documentation and 4 tests, including one for the permission rules.
- What I verified: I logged in as the demo developer and turned the filter on. All 4 bugs in the list were assigned to that user.
- Outcome: merged into `main`, with 87 tests.

**4. Investigate a test run that hung**

- How Code0 helped: one test run did not finish after about 4 minutes, so I stopped it. Code0 ran the tests again with open handle detection and checked for leftover processes.
- What I verified: the repeated run finished in 17 seconds with all 87 tests passing.
- Outcome: the hang did not happen again and its cause was not confirmed. Possible causes are OneDrive syncing the project folder, or several in-memory databases starting at once.

**5. Fix bugs stuck with unavailable assignees, and empty list pages**

- How Code0 helped: fixed two problems. An unfinished bug could stay assigned to someone who could no longer work on it, so the API now refuses to deactivate or demote people who still have unfinished bugs, and checks the assignee when a bug is edited or reopened. Opening a page after the end of the bug list now shows a link back to page 1. It also added tests for both.
- What I verified: I opened `/bugs?page=9` and the "Go to page 1" link worked. As the demo admin, I tried to deactivate Daniel, and it was refused because of his unfinished bugs.
- Outcome: both problems are fixed, with 100 server tests and 7 client tests passing.
