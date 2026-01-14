import express from 'express';
import cors from 'cors';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import healthRoutes from './routes/health.routes.js';
import studentHomeRoutes from './routes/student.home.routes.js';
import studentResultsRoutes from './routes/student.results.routes.js';
import studentAnnouncementRoutes from './routes/student.announcement.routes.js';
import studentEventsRoutes from './routes/student.events.routes.js';
import studentCoursesRoutes from './routes/student.courses.routes.js';
import studentAttendanceRoutes from './routes/student.attendance.routes.js';
import studentProfileRoutes from './routes/student.profile.routes.js';
import studentAssignmentsRoutes from './routes/student.assignments.routes.js';
import studentSubjectRoutes from './routes/student.subject.routes.js';
import studentTimetableRoutes from './routes/student.timetable.routes.js';
import studentExamRoutes from './routes/student.exam.routes.js';
import libraryRoutes from './routes/library.routes.js';
import adminDashboardRoutes from './routes/admin.dashboard.routes.js';
import adminRoutes from './routes/admin.routes.js';
import adminAttendanceRoutes from './routes/admin.attendance.routes.js';
import authRoutes from './routes/auth.routes.js';
import teacherHomeRoutes from './routes/teacher.home.routes.js';
import teacherRoutes from './routes/teacher.routes.js';
import uploadRoutes from './routes/upload.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Verify uploads directory exists
const uploadsPath = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsPath)) {
    console.log('⚠️  Creating uploads directory...');
    fs.mkdirSync(uploadsPath, { recursive: true });
}
const assignmentsPath = path.join(uploadsPath, 'assignments');
const submissionsPath = path.join(uploadsPath, 'submissions');
const examsPath = path.join(uploadsPath, 'exams');
const examSubmissionsPath = path.join(uploadsPath, 'exam_submissions');

if (!fs.existsSync(assignmentsPath)) {
    fs.mkdirSync(assignmentsPath, { recursive: true });
}
if (!fs.existsSync(submissionsPath)) {
    fs.mkdirSync(submissionsPath, { recursive: true });
}
if (!fs.existsSync(examsPath)) {
    fs.mkdirSync(examsPath, { recursive: true });
}
if (!fs.existsSync(examSubmissionsPath)) {
    fs.mkdirSync(examSubmissionsPath, { recursive: true });
}

console.log('📁 Uploads directory:', uploadsPath);
console.log('✅ Static files will be served from /uploads');

// Middleware
app.use(cors({
    origin: [
        'http://localhost:3000',
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:5175',
        'http://localhost:5176'
    ],
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================
// STATIC FILE SERVING - CRITICAL FOR PDF ACCESS
// ============================================
// Serve uploaded files publicly without authentication
console.log('📁 Configuring static file serving...');
console.log('   Uploads path:', uploadsPath);
console.log('   Serving at: /uploads');

// Serve static files with proper headers for PDFs
app.use('/uploads', express.static(uploadsPath, {
    setHeaders: (res, filePath) => {
        if (filePath.endsWith('.pdf')) {
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'inline');
        }
    },
    index: false,
    maxAge: 0
}));

console.log('✅ Static file serving configured successfully');

app.use(session({
    secret: process.env.SESSION_SECRET || 'lms-secret-key-123',
    resave: false,
    saveUninitialized: false,
    rolling: true, // Reset maxAge on every response
    name: 'connect.sid', // Default name
    cookie: {
        secure: false, // Set to true if using https
        httpOnly: true,
        sameSite: 'lax', // Correct for cross-port on same domain (localhost)
        maxAge: 24 * 60 * 60 * 1000, // 1 day
        path: '/'
    }
}));

// Routes
app.use('/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/student/home', studentHomeRoutes);
app.use('/api/student/results', studentResultsRoutes);
app.use('/api/student/announcements', studentAnnouncementRoutes);
app.use('/api/student/events', studentEventsRoutes);
app.use('/api/student/courses', studentCoursesRoutes);
app.use('/api/student/attendance', studentAttendanceRoutes);
app.use('/api/student/profile', studentProfileRoutes);
app.use('/api/student/assignments', studentAssignmentsRoutes);
app.use('/api/student/subjects', studentSubjectRoutes);
app.use('/api/student/timetable', studentTimetableRoutes);
app.use('/api/student/exams', studentExamRoutes);
app.use('/api/student/library', libraryRoutes);
app.use('/api/teacher/home', teacherHomeRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/admin/attendance', adminAttendanceRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/api/admin', adminRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal server error"
    });
});

export default app;
