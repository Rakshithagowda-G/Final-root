import express from 'express';
import upload, { uploadAssignment, uploadSubmission, uploadExam, uploadExamSubmission, uploadNote } from '../config/upload.js';
import { requireTeacherAuth } from '../middlewares/teacherAuth.js';
import { requireStudentAuth } from '../middlewares/studentAuth.js';
import isAdmin from '../middlewares/isAdmin.js';

const router = express.Router();

// Get base URL from environment or default to localhost
const getBaseUrl = () => {
    return process.env.BASE_URL || 'http://localhost:3002';
};

/**
 * POST /api/upload/assignment
 * Upload assignment file (Teachers only)
 */
router.post('/assignment', requireTeacherAuth, uploadAssignment.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const fileUrl = `${getBaseUrl()}/uploads/assignments/${req.file.filename}`;

        res.status(200).json({
            success: true,
            message: 'File uploaded successfully',
            data: {
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                fileUrl: fileUrl
            }
        });
    } catch (error) {
        console.error('Assignment upload error:', error);
        res.status(500).json({
            success: false,
            message: 'Error uploading file'
        });
    }
});

/**
 * POST /api/upload/submission
 * Upload submission file (Students only)
 */
router.post('/submission', requireStudentAuth, uploadSubmission.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const fileUrl = `${getBaseUrl()}/uploads/submissions/${req.file.filename}`;

        res.status(200).json({
            success: true,
            message: 'File uploaded successfully',
            data: {
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                fileUrl: fileUrl
            }
        });
    } catch (error) {
        console.error('Submission upload error:', error);
        res.status(500).json({
            success: false,
            message: 'Error uploading file'
        });
    }
});

/**
 * POST /api/upload/exam
 * Upload exam question paper (Admin/Teachers)
 */
router.post('/exam', (req, res, next) => {
    console.log('📤 Exam upload request received');
    console.log('   Session:', req.session);
    console.log('   Role:', req.session?.role);
    console.log('   Upload Type:', req.body.uploadType || req.query.uploadType);

    if (req.session && (req.session.role === 'ADMIN' || req.session.role === 'TEACHER')) {
        req.user = { userId: req.session.userId };
        return next();
    }
    return res.status(403).json({ success: false, message: 'Unauthorized. Admin or Teacher role required.' });
}, uploadExam.single('file'), (req, res) => {
    try {
        console.log('📄 File received:', req.file);
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }
        const fileUrl = `${getBaseUrl()}/uploads/exams/${req.file.filename}`;
        console.log('✅ File URL:', fileUrl);
        res.status(200).json({
            success: true,
            message: 'Question paper uploaded successfully',
            data: { filename: req.file.filename, fileUrl: fileUrl }
        });
    } catch (error) {
        console.error('❌ Exam upload error:', error);
        res.status(500).json({ success: false, message: 'Error uploading file' });
    }
});

/**
 * POST /api/upload/exam-submission
 * Upload exam answer sheet (Students only)
 */
router.post('/exam-submission', requireStudentAuth, uploadExamSubmission.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }
        const fileUrl = `${getBaseUrl()}/uploads/exam_submissions/${req.file.filename}`;
        res.status(200).json({
            success: true,
            message: 'Answer sheet uploaded successfully',
            data: { filename: req.file.filename, fileUrl: fileUrl }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error uploading file' });
    }
});

// Error handling middleware for multer errors
router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'File size exceeds 10MB limit'
            });
        }
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error.message === 'Only PDF and DOCX files are allowed') {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    next(error);
});

/**
 * POST /api/upload/note
 * Upload note file (Teachers only)
 */
router.post('/note', requireTeacherAuth, uploadNote.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const fileUrl = `${getBaseUrl()}/uploads/notes/${req.file.filename}`;

        res.status(200).json({
            success: true,
            message: 'Note uploaded successfully',
            data: {
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                fileUrl: fileUrl
            }
        });
    } catch (error) {
        console.error('Note upload error:', error);
        res.status(500).json({
            success: false,
            message: 'Error uploading file'
        });
    }
});

export default router;
