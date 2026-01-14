import express from 'express';
import {
    getStudentExams,
    submitExamAnswer,
    getExamResult
} from '../controllers/exam.controller.js';
import { requireStudentAuth } from '../middlewares/studentAuth.js';

const router = express.Router();

router.use(requireStudentAuth);

router.get('/', getStudentExams);
router.post('/submit', submitExamAnswer);
router.get('/:examId/result', getExamResult);

export default router;
