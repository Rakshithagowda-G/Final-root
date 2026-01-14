import express from 'express';
import { getStats, getTodayTimetable, getPendingActions, getNotifications, getAnnouncements } from '../controllers/teacher.home.controller.js';
import { requireTeacherAuth } from '../middlewares/teacherAuth.js';

const router = express.Router();

router.use(requireTeacherAuth);

router.get('/stats', getStats);
router.get('/timetable/today', getTodayTimetable);
router.get('/pending-actions', getPendingActions);
router.get('/notifications', getNotifications);
router.get('/announcements', getAnnouncements);

export default router;
