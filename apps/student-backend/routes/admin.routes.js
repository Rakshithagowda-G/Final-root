import express from 'express';
import isAdmin from '../middlewares/isAdmin.js';
import * as adminController from '../controllers/admin.controller.js';
import * as noteController from '../controllers/note.controller.js';
import * as examController from '../controllers/exam.controller.js';
import * as contactController from '../controllers/contact.controller.js';


const router = express.Router();

// Protect all routes in this router with isAdmin middleware
router.use(isAdmin);

// Admin Profile
router.get('/profile', adminController.getAdminProfile);
router.put('/profile', adminController.updateAdminProfile);

// User Management
router.post('/users', adminController.createUser);
router.get('/users', adminController.getUsers);

// Class Management
router.post('/classes', adminController.createClass);
router.get('/classes', adminController.getClasses);

// Subject Management
router.post('/subjects', adminController.createSubject);
router.get('/subjects', adminController.getSubjects);

// Parent Management
router.get('/parents', adminController.getParents);

// Student Management
router.post('/students', adminController.createStudent);
router.get('/students', adminController.getStudents);
router.get('/students/:id', adminController.getStudentById);
router.post('/teachers', adminController.createTeacher);
router.get('/teachers/by-class-subject', adminController.getTeachersByClassAndSubject);
router.get('/teachers', adminController.getTeachers);
router.get('/teachers/:id', adminController.getTeacherById);
router.put('/teachers/:id', adminController.updateTeacher);


// Assignment Management
router.post('/assign-teacher', adminController.assignTeacher);

// Announcement Management
router.post('/announcements', adminController.createAnnouncement);
router.get('/announcements', adminController.getAdminAnnouncements);

// Timetable Management
router.post('/timetable', adminController.createTimetable);
router.get('/timetable', adminController.getTimetables);

// Exam Management
router.post('/exams', examController.createExam);
router.get('/exams', examController.getAllExams);
router.patch('/exams/:examId/status', examController.approveQuestionPaper);
router.put('/exams/:examId', examController.updateExam);
router.delete('/exams/:examId', examController.deleteExam);
router.get('/results', examController.getAdminResults);

// Library/Notes Management
router.get('/library', noteController.getAdminNotes);
router.delete('/notes/:noteId', noteController.deleteNoteAdmin);

// Contact Request Management
router.get('/contact-requests', contactController.getContactRequests);
router.patch('/contact-requests/:id', contactController.updateContactStatus);


export default router;
