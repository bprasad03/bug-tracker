# Bug Tracker

Small teams lose track of bugs in chats and spreadsheets. This app keeps them in one place: report bugs, set their status and priority, assign them, and discuss them in comments.

Built with MongoDB, Express, React (Vite) and Node.js.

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
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/bug-tracker` |
| `CLIENT_ORIGIN` | Browser origin allowed by CORS | `http://localhost:5173` |

If you change `PORT`, change the proxy target in `client/vite.config.js` too.

## Run

Optionally, add 12 sample bugs. This never deletes data, and it skips samples that already exist:

```sh
cd server
npm run seed
```

Start the API and the client in two terminals:

```sh
cd server
npm run dev
```

```sh
cd client
npm run dev
```

Then open http://localhost:5173.

## Test and build

```sh
cd server
npm test
```

The tests use an in-memory MongoDB, so they never touch your data. The first run may download a MongoDB binary.

```sh
cd client
npm run build
```

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API and database state |
| GET | `/api/stats` | Total, counts by status and priority, 5 newest bugs |
| GET | `/api/bugs` | List bugs (see below) |
| POST | `/api/bugs` | Create a bug |
| GET | `/api/bugs/:id` | Get one bug with its comments |
| PUT | `/api/bugs/:id` | Update a bug; fields left out keep their value |
| DELETE | `/api/bugs/:id` | Delete a bug |
| PATCH | `/api/bugs/:id/status` | Change the status: `{ "status": "resolved" }` |
| POST | `/api/bugs/:id/comments` | Add a comment: `{ "author": "…", "text": "…" }` |
| DELETE | `/api/bugs/:id/comments/:commentId` | Delete a comment |

Query parameters of `GET /api/bugs`:

| Name | Values |
| --- | --- |
| `q` | Text to find in the title or description |
| `status` | `open`, `in_progress`, `resolved`, `closed` |
| `priority` | `low`, `medium`, `high`, `critical` |
| `sort` | `newest` (default), `oldest`, `updated`, `priority` |
| `page` | From 1 (default 1) |
| `limit` | 1 to 100 (default 10) |

The list leaves out comments. It returns `{ bugs, total, page, limit, totalPages }`.

Errors always look like this, with `errors` empty when no single field is at fault:

```json
{ "message": "Some fields are invalid", "errors": { "title": "Title is required" } }
```

Status codes: 400 for invalid data or a bad ID, 404 when something is not found, 413 for a request body over 100 KB, and 500 for server errors.

## Project structure

```
server/src/
  config/       Environment and database connection
  models/       Bug schema
  controllers/  Request handlers
  routes/       URL to controller mapping
  middleware/   ID validation and error handling
  utils/        Query parsing and shared helpers
  seed/         Sample data
  app.js        Express app, imported by the tests
  server.js     Connects to MongoDB and starts the app
client/src/
  api/          All API calls
  hooks/        Loading and submitting data
  components/   Reusable UI
  pages/        One component per route
  styles/       Plain CSS
```

## Known limitations

- There is no login. Anyone who can reach the API can change or delete everything, and reporter and author names are not verified. Run it on a trusted network only.
- If two people edit the same bug at once, the last save wins.
- Search scans every bug, which is fine for thousands of bugs but not for millions.
- Comments cannot be edited. They are stored inside the bug, which MongoDB limits to 16 MB.
- There are no attachments, notifications or change history.
- Form fields are validated by the API on submit, not while typing.
- The client has no automated tests.
- The Express server does not serve the built client. In production, host `client/dist` separately, route `/api` to the API, and send unknown paths to `index.html`.
