import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Check if uploads directory exists
const uploadsPath = path.join(__dirname, 'uploads');
console.log('Uploads directory path:', uploadsPath);
console.log('Uploads directory exists:', fs.existsSync(uploadsPath));

if (fs.existsSync(uploadsPath)) {
    const assignmentsPath = path.join(uploadsPath, 'assignments');
    const submissionsPath = path.join(uploadsPath, 'submissions');

    console.log('Assignments directory exists:', fs.existsSync(assignmentsPath));
    console.log('Submissions directory exists:', fs.existsSync(submissionsPath));

    if (fs.existsSync(submissionsPath)) {
        const files = fs.readdirSync(submissionsPath);
        console.log('Files in submissions:', files.length);
        if (files.length > 0) {
            console.log('Sample files:', files.slice(0, 3));
        }
    }
}

// Configure static file serving
app.use('/uploads', express.static(uploadsPath));

// Test route
app.get('/test', (req, res) => {
    res.json({
        message: 'Static file serving test',
        uploadsPath: uploadsPath,
        exists: fs.existsSync(uploadsPath)
    });
});

const PORT = 3003;
app.listen(PORT, () => {
    console.log(`\n✅ Test server running on http://localhost:${PORT}`);
    console.log(`📁 Static files served from: ${uploadsPath}`);
    console.log(`🔗 Test URL: http://localhost:${PORT}/test`);
    console.log(`\nIf you have a file at: ${uploadsPath}/submissions/test.pdf`);
    console.log(`It should be accessible at: http://localhost:${PORT}/uploads/submissions/test.pdf\n`);
});
