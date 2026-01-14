import express from 'express';
import {
    getStudentHomeOverview,
    getAttendanceStats,
    getPendingAssignments,
    getLatestResult,
    getLatestAnnouncements,
    // Legacy
    getWelcomeData,
    getHomeSummary,
    getAttendanceOverview,
    getTopAssignments,
    getGradeBook,
    getPerformance
} from '../controllers/student.home.controller.js';
import { requireStudentAuth } from '../middlewares/studentAuth.js';

const router = express.Router();

router.use(requireStudentAuth);

// New Routes
router.get('/overview', getStudentHomeOverview);
router.get('/attendance', getAttendanceStats);
router.get('/pending-assignments', getPendingAssignments);
router.get('/latest-result', getLatestResult);

// Legacy/Shared Routes
router.get('/welcome', getWelcomeData);
router.get('/summary', getHomeSummary);
router.get('/attendance-overview', getAttendanceOverview);
router.get('/assignments', getTopAssignments);
router.get('/announcements', getLatestAnnouncements);
router.get('/gradebook', getGradeBook);
router.get('/performance', getPerformance);

export default router;
