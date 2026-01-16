
import express from 'express';
import {
    getAttendanceSummary,
    getMonthlyAttendance,
    getSubjectWiseAttendance,
    getAttendanceHeader
} from '../controllers/parent.attendance.controller.js';
import requireParentAuth from '../middlewares/requireParentAuth.js';

const router = express.Router();

// All routes require parent authentication
router.use(requireParentAuth);

// GET /api/parent/attendance/header?studentId=... (Wrapper for ProfileHeader)
router.get('/header', getAttendanceHeader);

// GET /api/parent/attendance/summary?studentId=...
router.get('/summary', getAttendanceSummary);

// GET /api/parent/attendance/monthly?studentId=...
router.get('/monthly', getMonthlyAttendance);

// GET /api/parent/attendance/subjects?studentId=...
router.get('/subjects', getSubjectWiseAttendance);

export default router;
