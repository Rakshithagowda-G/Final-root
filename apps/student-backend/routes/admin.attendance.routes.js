import express from 'express';
import isAdmin from '../middlewares/isAdmin.js';
import * as adminAttendanceController from '../controllers/admin.attendance.controller.js';

const router = express.Router();

// Apply admin authentication to all routes
router.use(isAdmin);

router.get('/', adminAttendanceController.getAdminAttendanceOverview);

export default router;
