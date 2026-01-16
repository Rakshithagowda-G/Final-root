import express from 'express';
import { getParentMeetings } from '../controllers/parent.meeting.controller.js';
import requireParentAuth from '../middlewares/requireParentAuth.js';

const router = express.Router();

router.use(requireParentAuth);

router.get('/', getParentMeetings);

export default router;
