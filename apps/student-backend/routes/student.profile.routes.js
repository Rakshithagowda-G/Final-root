import express from 'express';
import { getProfile } from '../controllers/student.profile.controller.js';
import { requireStudentAuth } from '../middlewares/studentAuth.js';

const router = express.Router();

router.get('/', requireStudentAuth, getProfile);

export default router;
