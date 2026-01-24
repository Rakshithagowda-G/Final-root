import express from 'express';
import isAdmin from '../middlewares/isAdmin.js';
import { getClassWiseResults } from '../controllers/admin.results.controller.js';

const router = express.Router();

// Get class-wise results for admin
router.get('/results/class/:classId', isAdmin, getClassWiseResults);

export default router;
