# SDBCE College Management System

MERN application for Sushila Devi Bansal College of Engineering. The root package combines the frontend and backend into a single deployment: Express serves the built React app and its API from one origin.

## Prerequisites

- Node.js 18+
- MongoDB Community Server running locally

## Setup

Install all workspace dependencies from the project root:

```bash
npm install
```

Create the backend `.env` file (MongoDB must be reachable):

```powershell
Copy-Item backend\.env.example backend\.env
```

Review the backend credentials and `JWT_SECRET` in `backend/.env` before starting.

For local development, start the API and frontend in separate terminals:

```bash
npm run dev:backend
```

```bash
npm run dev:frontend
```

Open `http://localhost:5173`. Vite proxies `/api` and `/uploads` to the backend.

## Single service deployment

Configure the deployment service to use the repository root with:

```bash
npm install
npm run build
npm start
```

Set `MONGO_URI` to a reachable MongoDB database, `JWT_SECRET` to a long random secret, and `NODE_ENV=production`. The platform supplies `PORT`; the server uses it automatically. The frontend is served at the same origin as `/api`, so no frontend API URL or CORS setup is needed. Persistent file uploads require a persistent disk mounted at the backend's `uploads` directory; otherwise uploaded files may be lost when the service restarts or redeploys.

Seed an empty database once with `npm run seed` after configuring the backend environment. The seed command protects existing databases: if it finds existing CMS data, it skips seeding rather than clearing or overwriting records.

## Default development accounts

Credentials are configurable through `backend/.env` and are created by `npm.cmd run seed`.

- Super Admin: `superadmin@sdbce.edu` / `Admin@123`
- College Admin: `admin@sdbce.edu` / `Admin@123`
- Student: `student@sdbce.edu` / `Student@123`
- Faculty: `faculty@sdbce.edu` / `Faculty@123`

Change these credentials before any shared or production deployment.

The sample roles also include Accounts and Transport users, both with the development password `Staff@123`. Do not use any sample credentials outside local development.

## Student self-registration

Students can open `/signup` and create an account using their enrollment number and the email address already stored on their active student record. Administrators must create the student record and register its email first. Registration always assigns the `Student` role; users cannot select administrative roles. After registration, students can sign in with the email and password they chose.
