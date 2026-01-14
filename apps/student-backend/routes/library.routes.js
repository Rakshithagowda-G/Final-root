import express from 'express';
import * as libraryController from '../controllers/library.controller.js';
import * as noteController from '../controllers/note.controller.js';

import { requireStudentAuth } from '../middlewares/studentAuth.js';

const router = express.Router();

// Protect all routes
router.use(requireStudentAuth);

/**
 * E-Library Routes
 * Base path: /api/student/library
 */

// Note Routes (E-Library)
router.get('/notes/subjects', noteController.getStudentLibrarySubjects);
router.get('/subjects/:subjectId/chapters', noteController.getStudentChapters);
router.get('/chapters/:chapterName/notes', noteController.getStudentNotes);
router.get('/notes/download/:noteId', noteController.downloadNote);

// Get all books for an education level
router.get('/books', libraryController.getLibraryBooks);

// Get new arrivals (latest 4 books)
router.get('/books/new-arrivals', libraryController.getNewArrivals);

// Get books by subject
router.get('/books/subject', libraryController.getLibraryBooksBySubject);

// Download book PDF
router.get('/books/download/:bookId', libraryController.downloadBookPdf);

// Search books
router.get('/search', libraryController.searchLibraryBooks);

// Get unique subjects for an education level
router.get('/subjects', libraryController.getLibrarySubjects);

// Get a single book by ID
router.get('/books/:bookId', libraryController.getLibraryBookById);

export default router;
