import express from 'express';
import { createMeeting, getTeacherMeetings } from '../controllers/teacher.meeting.controller.js';
import { requireTeacherAuth } from '../middlewares/teacherAuth.js';

const router = express.Router();

router.use(requireTeacherAuth);

router.post('/', createMeeting);
router.get('/', getTeacherMeetings);

export default router;
