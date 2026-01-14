import express from 'express';
import { getDashboardSummary, getRecentAnnouncements, getActiveUsersToday } from '../controllers/admin.dashboard.controller.js';
import isAdmin from '../middlewares/isAdmin.js';

const router = express.Router();

// protect all routes
router.use(isAdmin);

router.get('/summary', getDashboardSummary);
router.get('/announcements', getRecentAnnouncements);
router.get('/active-users', getActiveUsersToday);

export default router;
