import express from 'express';
import { getAnnouncements, getAnnouncementsDashboard, getAnnouncementsHome } from '../controllers/student.announcement.controller.js';
import { requireStudentAuth } from '../middlewares/studentAuth.js';

const router = express.Router();

// Apply auth to all announcement routes
router.use(requireStudentAuth);

router.get('/', getAnnouncements);
router.get('/dashboard', getAnnouncementsDashboard);
router.get('/home', getAnnouncementsHome);

export default router;
