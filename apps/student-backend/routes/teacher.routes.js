import express from 'express';
import {
    getTeacherProfile,
    getTeacherClasses,
    getClassStudents,
    getTeacherSubjects,
    getTeacherUniqueClasses,
    getTeacherClassSubjects,
    getTeacherAssignments,
    createAssignment,
    getAssignmentSubmissions,
    gradeSubmission,
    reviewSubmission,
    getTeacherSchedule
} from '../controllers/teacher.controller.js';
import {
    getTeacherAnnouncements,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    getTeacherHomeAnnouncements
} from '../controllers/teacher.announcement.controller.js';
import {
    getTeacherExams,
    getExamSubmissions,
    evaluateSubmission,
    finalizeExamResults,
    uploadQuestionPaper
} from '../controllers/exam.controller.js';
import {
    getTeacherNotes,
    deleteNote,
    uploadNote
} from '../controllers/note.controller.js';
import { requireTeacherAuth } from '../middlewares/teacherAuth.js';

const router = express.Router();

// Apply requireTeacherAuth to all routes in this file
router.use(requireTeacherAuth);

router.get('/profile', getTeacherProfile);
router.get('/classes', getTeacherClasses);
router.get('/classes/:classId/students', getClassStudents);
router.get('/subjects', getTeacherSubjects);
router.get('/unique-classes', getTeacherUniqueClasses);
router.get('/classes/:classId/subjects', getTeacherClassSubjects);
router.get('/assignments', getTeacherAssignments);
router.post('/assignments', createAssignment);
router.get('/assignments/:assignmentId/submissions', getAssignmentSubmissions);
router.post('/submissions/:submissionId/grade', gradeSubmission);
router.post('/submissions/:submissionId/review', reviewSubmission);
router.get('/timetable', getTeacherSchedule);

// Announcement routes
router.get('/home/announcements', getTeacherHomeAnnouncements);
router.get('/announcements', getTeacherAnnouncements);
router.post('/announcements', createAnnouncement);
router.put('/announcements/:announcementId', updateAnnouncement);
router.delete('/announcements/:announcementId', deleteAnnouncement);

// Exam routes
router.get('/exams', getTeacherExams);
router.get('/exams/:examId/submissions', getExamSubmissions);
router.post('/exam-submissions/:submissionId/evaluate', evaluateSubmission);
router.post('/exams/:examId/finalize', finalizeExamResults);
// Note Management Routes
router.get('/notes', getTeacherNotes);
router.post('/notes', uploadNote);
router.delete('/notes/:noteId', deleteNote);

router.post('/exams/:examId/upload-paper', uploadQuestionPaper);

export default router;


