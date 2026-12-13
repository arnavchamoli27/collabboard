# CollabBoard

Real-time Kanban task manager for teams.

Live Link: https://collabboard-rldw.onrender.com

**Stack:** React, Node.js, Express, MongoDB, Socket.io, JWT

## Features
- Boards, lists and cards with drag-and-drop
- Live updates for everyone on the same board
- JWT authentication with bcrypt password hashing
- Owner, editor and viewer permissions, enforced on the server

## Run locally
Needs Node 20.6+ and MongoDB (local or Atlas).

```bash
npm install
npm install --prefix client
cp .env.example .env      # then edit it
npm run dev               # API on :5000
npm run dev:client        # second terminal, app on :5173
```

## Deploy on Render
1. Push this repo to GitHub.
2. Create a free MongoDB Atlas cluster, add a database user and allow Render to connect (Network Access).
3. In Render, choose **New > Blueprint** and select the repo.
4. Paste your Atlas connection string as `MONGODB_URI`.

## API
All `/api/boards` routes need `Authorization: Bearer <token>`.

| Route | Purpose |
|---|---|
| `POST /api/auth/register`, `/login` | Get a token |
| `GET, POST /api/boards` | List or create boards |
| `GET, DELETE /api/boards/:id` | Read or delete a board |
| `/api/boards/:id/members` | Add or remove members (owner) |
| `/api/boards/:id/lists` | Add or delete lists |
| `/api/boards/:id/cards` | Add, edit, move or delete cards |
