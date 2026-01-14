import express from 'express';
import {
    getAssignmentsSummary,
    getAssignmentsList,
    getSubmitTodayAssignments,
    downloadAssignmentFile,
    submitAssignment
} from '../controllers/student.assignments.controller.js';

import { requireStudentAuth } from '../middlewares/studentAuth.js';

const router = express.Router();

// Apply auth to all assignment routes
router.use(requireStudentAuth);

router.get('/summary', getAssignmentsSummary);
router.get('/', getAssignmentsList);
router.get('/submit-today', getSubmitTodayAssignments);
router.get('/:assignmentId/download', downloadAssignmentFile);
router.post('/:assignmentId/submit', submitAssignment);

export default router;
