# 🔌 Student Backend (BFF) - Core API Service

This is the primary Backend-for-Frontend (BFF) service for the **Digi-Dash** ecosystem. It manages student data, authentication across roles, and serves as the central data orchestrator for all dashboard applications.

---

## 🚀 Quick Start

1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Setup Environment**: 
   Ensure `.env` exists with the following configuration:
   ```env
   PORT=3002
   MONGODB_URI=mongodb://localhost:27017/student_db
   SESSION_SECRET=your_secret_key
   ```
3. **Run Server**:
   ```bash
   # Development mode with Hot-Reload
   npm run dev
   
   # Production mode
   npm start
   ```

---

## 🏗️ Core Architecture

- **Engine**: Node.js + Express (ES Modules)
- **Database**: MongoDB (Mongoose ODM)
- **Auth**: Session-based (Express-Session + Connect-Mongo)
- **Isolation**: Role-specific session cookies (`student.sid`, `teacher.sid`, `admin.sid`)

---

## 📡 API Reference

### 1. Student Portal APIs (`/api/student/...`)

#### 🏠 Home Dashboard
- `GET /home/welcome`: Returns student name and education level.
- `GET /home/summary`: Aggregates 4-card statistics (Attendance, Grades, Assignments).
- `GET /home/attendance-overview`: Latest monthly attendance trends for calendar view.
- `GET /home/assignments`: Returns top 5 urgent pending assignments.
- `GET /home/announcements`: Latest 5 announcements relevant to the student's grade/school.

#### 📊 Academic Performance
- `GET /results/overview`: Summary of GPA, Rank, and Total Marks.
- `GET /results/subjects`: Detailed breakdown of marks per subject.
- `GET /results/top-subjects`: Showcases subjects with highest performance medals.
- `GET /results/remarks`: Qualitative feedback from instructors.

#### 📅 Attendance & Schedule
- `GET /attendance/header`: High-level stats (Present/Absent/Leaves).
- `GET /attendance/monthly-rate`: Historical attendance percentage chart data.
- `GET /attendance/subject-wise`: Attendance percentage per course.
- `GET /events/today`: Today's class schedule and events.
- `GET /events/upcoming`: Future scheduled academic activities.

#### 📝 Assignments
- `GET /assignments`: Full list of tasks with status filtering.
- `GET /assignments/summary`: Counts for Total, Pending, and Overdue.
- `GET /assignments/submit-today`: Tasks due on the current system date.

---

### 2. Parent & Teacher APIs

- **Parent**: `GET /api/parent/profile` - Fetches parent details and linked children info.
- **Teacher**: `GET /api/teacher/announcements` - Create and manage class-specific broadcasts.
- **Teacher**: `POST /api/teacher/assignments/review` - Approve or Decline student submissions.

---

### 3. Unified Authentication (`/api/auth/...`)

- `POST /login`: Validates role-specific credentials and sets separate session cookies.
- `GET /logout`: Destroys the current role-specific session.
- `GET /check-session`: Validates current authentication status for the frontend.

---

## 🗄️ Database Models

| Model | Collection | Primary Responsibility |
|-------|------------|------------------------|
| **Student** | `students` | Core student registry and educational level mapping. |
| **Assignment** | `assignments` | Task metadata, deadline tracking, and student mapping. |
| **Attendance** | `attendancesnapshots` | Aggregated monthly attendance records and day-wise logs. |
| **Result** | `resultsnapshots` | Examination marks, percentages, ranks, and teacher remarks. |
| **Announcement**| `announcements` | Communications targeted by School, Class, or Role. |

---

## 🛠️ Utility & Seeding Scripts

| Command | Script Path | Description |
|---------|-------------|-------------|
| **Seed Core** | `npm run seed` | Deletes existing data and seeds Students, Results, Assignments, etc. |
| **Seed Courses**| `node scripts/seedCourses.js` | Populates the full academic course catalog. |
| **Seed Events** | `node scripts/seedEvents.js` | Populates realistic class schedules and calendar events. |
| **Super Admin** | `npm run create-super-admin` | Initializes the master Super Admin account. |
| **Debug Trace** | `node scripts/debugIndices.js` | Validates and repairs MongoDB collection indices. |

---

## 🔐 Role-Based Session Isolation

The backend implements a unique multi-cookie system to allow users with multiple roles (e.g., a Teacher who is also a Parent) to stay logged in simultaneously:

- **Student Cookie**: `student.sid`
- **Teacher Cookie**: `teacher.sid`
- **Admin Cookie**: `admin.sid`

*This is handled via role-specific middlewares that look for their designated cookies in arriving requests.*

---
*Last Refined: January 2026*
