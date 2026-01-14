import express from 'express';
import {
    getTodayClasses,
    getTomorrowClasses,
    getUpcomingClasses
} from '../controllers/student.timetable.controller.js';
import { requireStudentAuth } from '../middlewares/studentAuth.js';

const router = express.Router();

// All routes require student authentication
router.use(requireStudentAuth);

router.get('/today', getTodayClasses);
router.get('/tomorrow', getTomorrowClasses);
router.get('/upcoming', getUpcomingClasses);

export default router;
