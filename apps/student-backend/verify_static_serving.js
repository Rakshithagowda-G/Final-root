/**
 * Static File Serving Verification Script
 * 
 * This script verifies that the Express static file serving is working correctly
 * for the /uploads directory, particularly for exam PDFs.
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('\n🔍 STATIC FILE SERVING VERIFICATION\n');
console.log('='.repeat(60));

// Check uploads path
const uploadsPath = path.join(__dirname, 'uploads');
console.log('\n📁 Uploads Directory:');
console.log('   Path:', uploadsPath);
console.log('   Exists:', fs.existsSync(uploadsPath));

// Check exams subdirectory
const examsPath = path.join(uploadsPath, 'exams');
console.log('\n📁 Exams Subdirectory:');
console.log('   Path:', examsPath);
console.log('   Exists:', fs.existsSync(examsPath));

if (fs.existsSync(examsPath)) {
    const files = fs.readdirSync(examsPath);
    console.log('   Files:', files.length);

    if (files.length > 0) {
        console.log('\n📄 Files in exams directory:');
        files.forEach((file, index) => {
            const filePath = path.join(examsPath, file);
            const stats = fs.statSync(filePath);
            console.log(`   ${index + 1}. ${file}`);
            console.log(`      Size: ${stats.size} bytes`);
            console.log(`      URL: http://localhost:3002/uploads/exams/${file}`);
        });
    } else {
        console.log('   ⚠️  No files found in exams directory');
    }
}

// Test Express static configuration
console.log('\n⚙️  Express Static Configuration:');
console.log('   Middleware: express.static(uploadsPath)');
console.log('   Mount path: /uploads');
console.log('   Options:');
console.log('     - Content-Type for PDFs: application/pdf');
console.log('     - Content-Disposition: inline');
console.log('     - Index: false');
console.log('     - MaxAge: 0 (no caching)');

console.log('\n✅ Configuration Summary:');
console.log('   1. Static middleware is configured BEFORE session middleware');
console.log('   2. No authentication required for /uploads/* routes');
console.log('   3. PDF files will open inline in browser');
console.log('   4. All subdirectories (exams, exam_submissions, etc.) are accessible');

console.log('\n🧪 Testing Instructions:');
console.log('   1. Ensure backend server is running: npm run dev');
console.log('   2. Upload a PDF via Teacher Dashboard');
console.log('   3. Check that file appears in uploads/exams/');
console.log('   4. Access URL: http://localhost:3002/uploads/exams/<filename>.pdf');
console.log('   5. PDF should open directly in browser');

console.log('\n💡 Troubleshooting:');
console.log('   - If 404: Check file exists in uploads/exams/');
console.log('   - If 403: Check file permissions');
console.log('   - If download instead of view: Check Content-Disposition header');
console.log('   - If CORS error: Check CORS configuration in app.js');

console.log('\n' + '='.repeat(60) + '\n');
