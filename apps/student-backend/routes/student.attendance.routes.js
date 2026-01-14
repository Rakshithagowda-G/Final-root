import express from 'express';
import {
    getHeaderStats,
    getMonthlyRate,
    getAttendanceSummary,
    getSubjectWiseAttendance,
    getMonthlyAttendance,
    getSubjectAttendance
} from '../controllers/student.attendance.controller.js';

import { requireStudentAuth } from '../middlewares/studentAuth.js';

const router = express.Router();

router.use(requireStudentAuth);

router.get('/header', getHeaderStats);
router.get('/monthly-rate', getMonthlyRate);
router.get('/monthly', getMonthlyAttendance);
router.get('/summary', getAttendanceSummary);
router.get('/subject-wise', getSubjectWiseAttendance);
router.get('/subjects', getSubjectAttendance);

export default router;
