import express from 'express';
import cors from 'cors';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import MongoStore from 'connect-mongo';
import dotenv from 'dotenv';
dotenv.config();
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
import adminAuthRoutes from './routes/admin.auth.routes.js';
import parentAuthRoutes from './routes/parent.auth.routes.js';
import parentRoutes from './routes/parent.routes.js';
import parentAttendanceRoutes from './routes/parent.attendance.routes.js';
import adminManagementRoutes from './routes/admin.management.routes.js';
import studentMeetingRoutes from './routes/student.meeting.routes.js';
import teacherMeetingRoutes from './routes/teacher.meeting.routes.js';
import parentMeetingRoutes from './routes/parent.meeting.routes.js';
import publicContactRoutes from './routes/public.contact.routes.js';
import adminResultsRoutes from './routes/admin.results.routes.js';
import chatRoutes from './routes/chat.routes.js';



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
        'http://localhost:5176',
        'http://localhost:5177'
    ],
    credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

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

const mongoUrl = process.env.MONGODB_URI || 'mongodb://localhost:27017/student_db';

const baseSessionConfig = {
    secret: process.env.SESSION_SECRET || 'lms-secret-key-123',
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
        secure: false, // Set to true if using https
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000, // 1 day
        path: '/'
    }
};

// 1. Student Session
const studentSession = session({
    ...baseSessionConfig,
    name: 'student.sid',
    store: MongoStore.create({
        mongoUrl,
        collectionName: 'sessions_student',
        ttl: 24 * 60 * 60 // 1 day
    })
});

// 2. Teacher Session
const teacherSession = session({
    ...baseSessionConfig,
    name: 'teacher.sid',
    store: MongoStore.create({
        mongoUrl,
        collectionName: 'sessions_teacher',
        ttl: 24 * 60 * 60
    })
});

// 3. Admin Session
const adminSession = session({
    ...baseSessionConfig,
    name: 'admin.sid',
    store: MongoStore.create({
        mongoUrl,
        collectionName: 'sessions_admin',
        ttl: 24 * 60 * 60
    })
});

// 4. Parent Session
const parentSession = session({
    ...baseSessionConfig,
    name: 'parent.sid',
    store: MongoStore.create({
        mongoUrl,
        collectionName: 'sessions_parent',
        ttl: 24 * 60 * 60
    })
});

// Apply Sessions to Route Prefixes
app.use('/api/student', studentSession);
app.use('/api/teacher', teacherSession);
app.use('/api/admin', adminSession);
app.use('/api/parent', parentSession);
// Legacy support for existing student frontend calling /api/auth
app.use('/api/auth', studentSession);

// Routes
app.use('/health', healthRoutes);
app.use('/api/auth', authRoutes); // Legacy generic auth (defaults to student session via prefix above if mounted? No, /api/auth is root)
// Mount scoped auth routes
app.use('/api/student/auth', authRoutes);
app.use('/api/teacher/auth', authRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/parent/auth', parentAuthRoutes);
app.use('/api/parent', parentRoutes); // Data routes
app.use('/api/parent/attendance', parentAttendanceRoutes);
app.use('/api/parent/meetings', parentMeetingRoutes);
app.use('/api/admin', adminManagementRoutes); // Mounts /admins endpoints
app.use('/api/public/contact', publicContactRoutes);


app.use('/api/upload', uploadRoutes); // Generic upload (public/no-session)
// Mount uploads under role prefixes to inherit session middleware
app.use('/api/teacher/upload', uploadRoutes);
app.use('/api/student/upload', uploadRoutes);
app.use('/api/admin/upload', uploadRoutes);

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
app.use('/api/student/meetings', studentMeetingRoutes);
app.use('/api/student/library', libraryRoutes);
app.use('/api/teacher/home', teacherHomeRoutes);
app.use('/api/teacher/meetings', teacherMeetingRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/admin/attendance', adminAttendanceRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin', adminResultsRoutes);
app.use('/api/chat', chatRoutes); // Global fallback
app.use('/api/messages', chatRoutes); // Global fallback

// Role-prefixed mounts (inherits role session)
app.use('/api/student/chat', chatRoutes);
app.use('/api/teacher/chat', chatRoutes);
app.use('/api/admin/chat', chatRoutes);
app.use('/api/parent/chat', chatRoutes);

app.use('/api/student/messages', chatRoutes);
app.use('/api/teacher/messages', chatRoutes);
app.use('/api/admin/messages', chatRoutes);
app.use('/api/parent/messages', chatRoutes);


// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal server error"
    });
});

export default app;
