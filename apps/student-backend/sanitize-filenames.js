import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.join(__dirname, 'uploads');
const submissionsDir = path.join(uploadsDir, 'submissions');
const assignmentsDir = path.join(uploadsDir, 'assignments');

function sanitizeFilename(filename) {
    const ext = path.extname(filename);
    const nameWithoutExt = path.basename(filename, ext);

    // Sanitize: remove spaces and special characters
    const sanitized = nameWithoutExt
        .replace(/\s+/g, '-')           // Replace spaces with hyphens
        .replace(/[^a-zA-Z0-9-_]/g, '') // Remove special characters
        .substring(0, 100);             // Limit length

    return sanitized + ext;
}

function renameFilesInDirectory(directory) {
    if (!fs.existsSync(directory)) {
        console.log(`Directory does not exist: ${directory}`);
        return;
    }

    const files = fs.readdirSync(directory);
    let renamed = 0;

    console.log(`\nProcessing ${directory}...`);
    console.log(`Found ${files.length} files`);

    files.forEach(file => {
        if (file === '.gitignore') return;

        const oldPath = path.join(directory, file);
        const newFilename = sanitizeFilename(file);
        const newPath = path.join(directory, newFilename);

        if (file !== newFilename) {
            try {
                fs.renameSync(oldPath, newPath);
                console.log(`✅ Renamed: ${file} → ${newFilename}`);
                renamed++;
            } catch (error) {
                console.error(`❌ Error renaming ${file}:`, error.message);
            }
        }
    });

    console.log(`Renamed ${renamed} files in ${path.basename(directory)}`);
}

console.log('🔧 Sanitizing filenames in uploads directory...\n');

renameFilesInDirectory(submissionsDir);
renameFilesInDirectory(assignmentsDir);

console.log('\n✅ Done! All filenames have been sanitized.');
console.log('Files are now URL-safe (no spaces or special characters).');
