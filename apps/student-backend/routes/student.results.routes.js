import express from 'express';
import {
    getLatestStudentResult,
    getStudentLegacyResults,
    getExamResult
} from '../controllers/exam.controller.js';
import { requireStudentAuth } from '../middlewares/studentAuth.js';

const router = express.Router();

router.use(requireStudentAuth);

router.get('/latest', getLatestStudentResult);
router.get('/', getStudentLegacyResults);
router.get('/:examId', getExamResult);

export default router;
