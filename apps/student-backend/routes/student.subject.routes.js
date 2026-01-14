import express from 'express';
import { getStudentSubjects } from '../controllers/student.subject.controller.js';
import { requireStudentAuth } from '../middlewares/studentAuth.js';

const router = express.Router();

router.get('/', requireStudentAuth, getStudentSubjects);

export default router;
