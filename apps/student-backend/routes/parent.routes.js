import express from 'express';
import {
    getHomeSummary,
    getHomeAssignments,
    getPerformanceAnalytics,
    getAnnouncements,
    getAssignments,
    getProfile,
    getAttendanceSummary,
    getResults
} from '../controllers/parent.data.controller.js';
import requireParentAuth from '../middlewares/requireParentAuth.js';

const router = express.Router();

// All routes require parent authentication
router.use(requireParentAuth);

router.get('/home', getHomeSummary);
router.get('/home/assignments', getHomeAssignments);
router.get('/announcements', getAnnouncements);
router.get('/assignments', getAssignments);
router.get('/profile', getProfile);

router.get('/performance/analytics', getPerformanceAnalytics);
router.get('/results', getResults);

export default router;
