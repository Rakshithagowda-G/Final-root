import express from 'express';
import { getStudentMeetings } from '../controllers/student.meeting.controller.js';
import { requireStudentAuth } from '../middlewares/studentAuth.js';

const router = express.Router();

router.use(requireStudentAuth);

router.get('/', getStudentMeetings);

export default router;
