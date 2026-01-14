import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '..', 'uploads');
const assignmentsDir = path.join(uploadsDir, 'assignments');
const submissionsDir = path.join(uploadsDir, 'submissions');
const examsDir = path.join(uploadsDir, 'exams');
const examSubmissionsDir = path.join(uploadsDir, 'exam_submissions');
const notesDir = path.join(uploadsDir, 'notes');

[uploadsDir, assignmentsDir, submissionsDir, examsDir, examSubmissionsDir, notesDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Configure storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Determine folder based on upload type
        const uploadType = req.body.uploadType || req.query.uploadType || 'assignments';
        let folder = assignmentsDir;
        if (uploadType === 'submission') folder = submissionsDir;
        if (uploadType === 'exam') folder = examsDir;
        if (uploadType === 'exam_submission') folder = examSubmissionsDir;
        cb(null, folder);
    },
    filename: function (req, file, cb) {
        // Generate unique filename: timestamp-originalname
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const nameWithoutExt = path.basename(file.originalname, ext);

        // Sanitize filename: remove spaces and special characters
        const sanitizedName = nameWithoutExt
            .replace(/\s+/g, '-')           // Replace spaces with hyphens
            .replace(/[^a-zA-Z0-9-_]/g, '') // Remove special characters
            .substring(0, 50);              // Limit length

        const finalFilename = sanitizedName + '-' + uniqueSuffix + ext;
        cb(null, finalFilename);
    }
});

// File filter - only allow PDF and DOCX
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    const allowedExtensions = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();

    if (allowedTypes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF and DOCX files are allowed'), false);
    }
};

// PDF Only filter for Notes
const pdfFileFilter = (req, file, cb) => {
    if (file.mimetype === 'application/pdf' && path.extname(file.originalname).toLowerCase() === '.pdf') {
        cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed for Notes'), false);
    }
};

// Create separate storage configurations for each upload type
const createStorage = (destinationFolder) => {
    return multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, destinationFolder);
        },
        filename: function (req, file, cb) {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            const ext = path.extname(file.originalname);
            const nameWithoutExt = path.basename(file.originalname, ext);

            const sanitizedName = nameWithoutExt
                .replace(/\s+/g, '-')
                .replace(/[^a-zA-Z0-9-_]/g, '')
                .substring(0, 50);

            const finalFilename = sanitizedName + '-' + uniqueSuffix + ext;
            cb(null, finalFilename);
        }
    });
};

// Create multer instances for each upload type
const uploadAssignment = multer({
    storage: createStorage(assignmentsDir),
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 }
});

const uploadSubmission = multer({
    storage: createStorage(submissionsDir),
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 }
});

const uploadExam = multer({
    storage: createStorage(examsDir),
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 }
});

const uploadExamSubmission = multer({
    storage: createStorage(examSubmissionsDir),
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 }
});

const uploadNote = multer({
    storage: createStorage(notesDir),
    fileFilter: pdfFileFilter,
    limits: { fileSize: 20 * 1024 * 1024 } // 20MB limit for notes
});

// Default upload (for backward compatibility)
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 }
});

// Export all upload instances
export default upload;
export { uploadAssignment, uploadSubmission, uploadExam, uploadExamSubmission, uploadNote };
