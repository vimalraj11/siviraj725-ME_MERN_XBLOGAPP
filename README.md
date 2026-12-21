# XBlogApp (MERN)

A blog app with JWT and Google (Firebase) login, posts with images and tags, likes, comments, search, and an admin dashboard.

- `server/`: Express, Mongoose, JWT, bcrypt. Runs on port 5000.
- `client/`: React (Vite), React Router, Axios. Runs on port 3000.
- `assessment/`: Crio Cypress tests.

## Run

Needs Node 20 or newer (tested on 20.17 and 24).

```bash
# backend
cd server
npm install
npm start          # http://localhost:5000

# frontend (new terminal)
cd client
npm install
npm start          # http://localhost:3000
```

### server/.env (copy from `.env.example`; not committed)

| Key | What it is |
| --- | --- |
| `PORT` | `5000` |
| `MONGO_URI` | MongoDB Atlas connection string (if unset, local `mongodb://127.0.0.1:27017/xblogapp` is tried) |
| `JWT_SECRET` | long random string used to sign tokens (if unset, a random one is used for that run) |
| `JWT_EXPIRES_IN` | token lifetime, e.g. `7d` |
| `CLIENT_URL` | allowed origins, comma-separated (empty = allow all) |

### client/.env (copy from `.env.example`; not committed)

| Key | What it is |
| --- | --- |
| `VITE_API_URL` | backend URL, e.g. `http://localhost:5000` |
| `VITE_FIREBASE_*` | Firebase web app config (Google login) |
| `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET` | Cloudinary unsigned upload preset (avatars, post images) |

Make a user an admin: `cd server && npm run make-admin -- someone@example.com`

## API

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | - | `{ name, email, password, avatar }` → 201 `{ token, user }` |
| POST | `/api/auth/login` | - | `{ email, password }` → `{ token, user }` |
| POST | `/api/auth/google-login` | - | `{ name, email, avatar }`; creates the user if new |
| GET | `/api/users/me` | user | profile + `postCount` |
| PUT | `/api/users/me` | user | `{ name, avatar }` |
| GET | `/api/users/me/posts` | user | own posts |
| GET | `/api/users/:id` | - | profile + `postCount` |
| GET | `/api/users` | admin | all users |
| GET | `/api/posts?search=&tags=a,b` | optional | search title/content, filter tags |
| POST | `/api/posts` | user | `{ title, content, image, tags }` → 201 |
| GET | `/api/posts/:id` | optional | includes `likedByCurrentUser` |
| PUT | `/api/posts/:id` | owner/admin | |
| DELETE | `/api/posts/:id` | owner/admin | also deletes its comments |
| POST | `/api/posts/:id/like` | user | toggles; `{ message, totalLikes, likedByCurrentUser }` |
| GET | `/api/posts/:id/comments` | - | |
| POST | `/api/posts/:id/comments` | user | `{ text }` → 201 |
| DELETE | `/api/comments/:id` | author/admin | |

## Using the app

1. **Signup** with name, email and password (or **Sign Up with Google**). You are logged in straight away.
2. **Home** lists every post. Type in **Search by keyword...** to match titles and content, or in **Filter by tags (comma-separated)**; clicking a tag on a card filters by it.
3. **Dashboard** shows **My Posts**. Use **+ Create Post** to write one (title, content, tags, optional image), and **View / Edit / Delete** on each post.
4. Open a post to **Like** it (click again to unlike) and to add or delete your comments.
5. **Profile** shows your details and **Total Posts**; **Edit Profile** changes your name and avatar.
6. Admins also see **Admin** in the navbar: totals for posts, users, likes and comments, and a table of all posts they can delete. Admins can delete any post or comment from Home and the post page too.

## Security

- Passwords are hashed with bcrypt and never returned by the API.
- JWT on every private route; owner-or-admin checks on post and comment edits and deletes; `authorize('admin')` on admin routes.
- Auth inputs must be strings (blocks `{ "$gt": "" }` style query injection); search text is regex-escaped.
- `helmet` security headers, a rate limit of 100 requests per 15 minutes on `/api/auth`, a 1 MB JSON body limit.
- Server errors are logged with the request path; clients only get a generic message.
- All secrets live in `.env` files, which are not committed.

## How it works

- Passwords are hashed with bcrypt in a Mongoose `pre('save')` hook; login returns a JWT that the client keeps in `localStorage` and sends as `Authorization: Bearer <token>`.
- `protect` blocks requests without a valid token; `optionalAuth` reads it when present so public post lists can still return `likedByCurrentUser`; `authorize('admin')` guards admin routes.
- Likes are an array of user ids on the post, toggled with `$addToSet` / `$pull`.
- Images are uploaded from the browser straight to Cloudinary; only the returned URL is saved in MongoDB.
- Missing Firebase or Cloudinary keys do not break the app: the Google buttons show "Google login is not configured yet." and image inputs are disabled with a note.

## Tests

```bash
cd assessment
npm install
npx cypress run --spec "cypress/e2e/backend.cy.js"   # comment out baseUrl in cypress.config.js
npx cypress run --spec "cypress/e2e/frontend.cy.js"  # baseUrl uncommented
npx cypress run --spec "cypress/e2e/spec.cy.js"
```

## Deploy

- Frontend (Vercel): https://siviraj725-me-mern-xblogapp.vercel.app
- Backend (Render): https://xblogapp-api.onrender.com (free tier sleeps when idle; the first request can take ~50s)

- Backend on Render: root directory `server`, build `npm install`, start `npm start`, same env vars as `server/.env`.
- Frontend on Vercel: root directory `client`, framework Vite, set `VITE_API_URL` to the Render URL. `vercel.json` rewrites all paths to `index.html`.
