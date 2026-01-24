# 🎓 Digi-Dash: Unified Digital Dashboard System

[![Project Status: Active](https://img.shields.io/badge/Project%20Status-Active-brightgreen.svg)](https://github.com/Rakshithagowda-G/Final-root)
[![License: Private](https://img.shields.io/badge/License-Private-red.svg)](LICENSE)
[![Node.js Version](https://img.shields.io/badge/Node.js-v16%2B-green.svg)](https://nodejs.org/)
[![React Version](https://img.shields.io/badge/React-19.0-blue.svg)](https://reactjs.org/)
[![Database](https://img.shields.io/badge/Database-MongoDB-brightgreen.svg)](https://www.mongodb.com/)

**Digi-Dash** is a state-of-the-art, multi-tenant educational management ecosystem. It provides a seamless, role-based experience for Students, Teachers, Parents, and Administrators through a unified authentication gateway and specialized dashboard applications.

---

## 🏗️ System Architecture

Digi-Dash is built on a **Micro-Frontend** inspired architecture where each role-specific dashboard is a standalone application, integrated through a central authentication portal.

```mermaid
graph TD
    A[Public Landing Page] --> B[Login Gateway :3000]
    B -->|Authenticate| C{Role Router}
    C -->|Student| D[Student Dashboards :5173/5171]
    C -->|Teacher| E[Teacher Dashboard :5175]
    C -->|Admin| F[Admin Dashboard :5174]
    C -->|Parent| G[Parent Portal :5176]
    
    D & E & F & G <--> H[Node.js BFF Backend :3002/3001]
    H <--> I[(MongoDB)]
```

---

## 📂 Project Structure & Port Mapping

| Component | Directory Path | Port | Description |
|-----------|----------------|------|-------------|
| **Core API (BFF)** | `/apps/student-backend` | `3002` | Main API service handling all business logic. |
| **Login Gateway** | `/apps/login` | `3000` | Central auth hub with role-based routing. |
| **Admin Dashboard** | `/apps/ADMIN-DB` | `5174` | Control panel for school management. |
| **Teacher Dashboard**| `/apps/teacher-dashboard`| `5175` | Grading, attendance, and class management. |
| **Parent Portal** | `/apps/Parent` | `5176` | Child progress tracking and communication. |
| **Student (Primary)** | `/apps/studnet-primary` | `5173` | Simplified UI for younger students. |
| **Student (Middle)** | `/apps/student-middle-school`| `5171` | Comprehensive dashboard for middle school. |
| **Student (Univ)** | `/apps/student-universiry` | `5172` | Advanced portal for university students. |

---

## 🚀 Installation & Development

### 📋 Prerequisites
- **Node.js**: v18.x or higher
- **MongoDB**: Local instance or Atlas URI
- **npm**: v9.x or higher

### 🛠️ Setup Instructions

1. **Install all dependencies (Universal):**
   ```bash
   npm run install:all
   ```

2. **Backend Configuration:**
   Create a `.env` file in `apps/student-backend/`:
   ```env
   PORT=3002
   MONGODB_URI=mongodb://localhost:27017/student_db
   SESSION_SECRET=your_super_secret_key
   ```

3. **Running the System:**
   Starts all dashboards and the login app concurrently:
   ```bash
   npm run dev
   ```

---

## 📡 API Reference (Student Backend)

The system uses a **RESTful API** architecture serving multiple frontends.

### 🏠 Dashboard Overview
- `GET /api/student/home/welcome`: Student profile & greeting.
- `GET /api/student/home/summary`: Snapshot of attendance, grades, and tasks.

### � Academic Records
- `GET /api/student/results/overview`: Total marks, percentage, and rank.
- `GET /api/student/results/subjects`: Subject-wise marks breakdown.
- `GET /api/student/assignments`: Full list of tasks with submission status.

### 🗓️ Attendance & Events
- `GET /api/student/attendance/header`: High-level stats (Present/Absent).
- `GET /api/student/events/today`: Scheduled classes and activities.

---

## �️ Data Management & Seeding

The system includes a robust engine to generate sample educational data.

| Command | Script Path | Purpose |
|---------|-------------|---------|
| `npm run seed` | `scripts/seed.js` | Seeds Students, Results, and Attendance. |
| `npm run seed-addl` | `scripts/seedCourses.js` | Seeds full course catalogs. |
| `npm run mk-admin` | `scripts/create_super_admin.js`| Initializes the first Super Admin. |

---

## 🔐 Security: Multi-Session Isolation

Digi-Dash implements **Multi-Session Isolation**, allowing a user to be logged into multiple roles (e.g., Teacher and Parent) in the same browser without conflicts.

- **Student Cookie:** `student.sid`
- **Teacher Cookie:** `teacher.sid`
- **Admin Cookie:** `admin.sid`
- **Parent Cookie:** `parent.sid`

---

## � Tech Stack

- **Frontend:** React 19, Vite, TailwindCSS, Framer Motion, Chart.js.
- **Backend:** Node.js, Express.js.
- **Database:** MongoDB with Mongoose ODM.
- **Auth:** Express-Session with MongoStore.

---

## 🔧 Troubleshooting

- **Port Conflict:** Ensure ports 3000, 3002, 5171-5176 are available.
- **Empty Data:** Ensure you run `npm run seed` to populate the database.
- **Redirects:** The Login app redirects based on hardcoded ports. If you change a port, update `apps/login/src/Components/LoginRegister/LoginRegister.jsx`.

---
*Developed with ❤️ for Advanced School Management. © 2026 Digi-Dash Team.*
