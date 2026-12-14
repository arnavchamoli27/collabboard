# CollabBoard — Real-Time Team Collaboration Platform

<p align="center">
  <strong>Plan together. Collaborate in real time. Get things done.</strong>
</p>

<p align="center">
  A collaborative Kanban task management platform designed to help teams organize work, manage tasks, and stay synchronized with real-time updates.
</p>

<p align="center">
  <a href="https://collabboard-rldw.onrender.com/">🌐 Live Demo</a> •
  <a href="https://github.com/arnavchamoli27/collabboard"> GitHub Repository</a>
</p>

---

## Overview

**CollabBoard** is a real-time team task management application that makes project collaboration simple and efficient.

Inspired by modern Kanban-based project management tools, CollabBoard allows teams to create boards, organize tasks into lists, manage team members, and track progress through an intuitive drag-and-drop interface.

With real-time synchronization powered by Socket.IO and secure role-based access control, every team member stays on the same page.

## Features

- ** Kanban Boards** — Create and manage boards to organize projects and workflows.
- ** Task Management** — Create, edit, move, and delete task cards.
- ** Drag & Drop** — Easily move tasks across lists and organize workflows.
- ** Real-Time Collaboration** — Changes are synchronized instantly using Socket.IO.
- ** Secure Authentication** — JWT-based authentication with bcrypt password hashing.
- ** Role-Based Access Control** — Owner, Editor, and Viewer permissions.
- ** Server-Side Authorization** — Permissions are enforced on the backend.
- ** Cloud Deployment** — Deployed using Render with MongoDB Atlas support.

## Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend UI |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB | Database |
| Mongoose | Database modeling |
| Socket.IO | Real-time communication |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Render | Deployment |

## Architecture

CollabBoard follows a client-server architecture.

```text
              ┌──────────────────────┐
              │      React Client    │
              │                      │
              │  Boards & Task UI    │
              └──────────┬───────────┘
                         │
                HTTP / Socket.IO
                         │
              ┌──────────▼───────────┐
              │    Express Server   │
              │                      │
              │  REST API            │
              │  Authentication      │
              │  Authorization       │
              │  Socket.IO           │
              └──────────┬───────────┘
                         │
              ┌──────────▼───────────┐
              │       MongoDB        │
              │                      │
              │  Users & Boards      │
              │  Lists & Cards       │
              └──────────────────────┘
```

## Getting Started

Follow these steps to run CollabBoard locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) (v20.6 or higher)
- [MongoDB](https://www.mongodb.com/) (local installation or MongoDB Atlas)
- npm (included with Node.js)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/arnavchamoli27/collabboard.git

cd collabboard
```

### 2. Install dependencies

Install backend dependencies:

```bash
npm install
```

Install frontend dependencies:

```bash
npm install --prefix client
```

### 3. Configure environment variables

Create a `.env` file in the root directory.

```env
MONGODB_URI=mongodb://127.0.0.1:27017/collabboard
JWT_SECRET=your_secure_random_secret
PORT=5000
```

**Environment variables:**

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used for JWT authentication |
| `PORT` | Backend server port |

For MongoDB Atlas, replace the local MongoDB URI with your Atlas connection string.

### 4. Start the backend

```bash
npm run dev
```

The backend API will run at:

`http://localhost:5000`

### 5. Start the frontend

Open another terminal and run:

```bash
npm run dev:client
```

The frontend will be available at:

`http://localhost:5173`

 **You're all set!** CollabBoard should now be running locally.

## API Documentation

All `/api/boards` endpoints require authentication through a JWT Bearer token.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |

### Boards

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/boards` | Retrieve boards |
| POST | `/api/boards` | Create a board |
| GET | `/api/boards/:id` | Retrieve a specific board |
| DELETE | `/api/boards/:id` | Delete a board |

### Team Members

| Method | Endpoint | Description |
|---|---|---|
| `/api/boards/:id/members` | Add or remove board members (owner only) |

### Lists & Cards

| Endpoint | Description |
|---|---|
| `/api/boards/:id/lists` | Create or delete lists |
| `/api/boards/:id/cards` | Create, edit, move, or delete cards |

### Authentication Header

Include the following header when accessing protected board routes:

```http
Authorization: Bearer <your_jwt_token>
```

## User Roles & Permissions

CollabBoard supports three levels of access:

| Role | Permissions |
|---|---|
| Owner | Full board management and member administration |
| Editor | Collaborate and manage board content |
| Viewer | View board content |

Permissions are validated on the server to help prevent unauthorized actions.

## Live Deployment

Try the live application:

**[ Open CollabBoard](https://collabboard-rldw.onrender.com/)**

The application is deployed on Render and uses MongoDB for persistent data storage.

### Deployment

To deploy your own instance:

1. Fork or clone this repository.
2. Create a MongoDB Atlas cluster.
3. Configure the database user and network access.
4. Connect your GitHub repository to Render.
5. Create a new Render Blueprint using the repository's `render.yaml`.
6. Configure `MONGODB_URI` with your MongoDB Atlas connection string.
7. Configure a secure `JWT_SECRET`.
8. Deploy the application.

## Project Structure

```text
collabboard/
│
├── client/                 # React frontend
│
├── server/                 # Node.js / Express backend
│
├── .github/
│   └── workflows/          # GitHub Actions workflows
│
├── .env.example            # Environment variable template
├── .gitignore
├── package.json            # Root dependencies and scripts
├── package-lock.json
├── render.yaml             # Render deployment configuration
└── README.md
```

## Future Improvements

Potential areas for expanding CollabBoard include:

- [ ] Task due dates and priority levels
- [ ] Task comments and activity history
- [ ] File attachments
- [ ] Notifications and reminders
- [ ] Advanced board filtering and search
- [ ] Team analytics and productivity insights
- [ ] Dark mode

## Contributing

Contributions, suggestions, and feature requests are welcome!

1. Fork the repository.
2. Create a new branch:

   ```bash
   git checkout -b feature/your-feature
   ```

3. Commit your changes:

   ```bash
   git commit -m "Add: your feature"
   ```

4. Push your branch:

   ```bash
   git push origin feature/your-feature
   ```

5. Open a Pull Request.

## Author

**Arnav Chamoli**

- GitHub: [@arnavchamoli27](https://github.com/arnavchamoli27)

and Socket.IO.
</p>
