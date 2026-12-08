# SDBCE College Management System

Local MERN application for Sushila Devi Bansal College of Engineering.

## Prerequisites

- Node.js 18+
- MongoDB Community Server running locally

## Setup

Create local `.env` files from the examples. Run from the project root:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

In Command Prompt, use `copy` instead. Review the backend credentials and `JWT_SECRET` in `backend/.env` before starting.

Backend terminal:

```bash
cd backend
npm.cmd install
npm.cmd run seed
npm.cmd run dev
```

In another terminal:

```bash
cd frontend
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173`.

The backend seed command protects existing databases: if it finds existing CMS data, it skips seeding rather than clearing or overwriting records.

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
