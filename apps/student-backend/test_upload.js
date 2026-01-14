/**
 * Test script to verify exam upload functionality
 * 
 * This script helps diagnose upload issues by:
 * 1. Checking if uploads directory exists
 * 2. Verifying file permissions
 * 3. Testing the upload configuration
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsPath = path.join(__dirname, 'uploads');
const examsPath = path.join(uploadsPath, 'exams');

console.log('🔍 Upload Directory Diagnostics\n');
console.log('='.repeat(50));

// Check uploads directory
console.log('\n📁 Checking uploads directory...');
console.log('   Path:', uploadsPath);
console.log('   Exists:', fs.existsSync(uploadsPath));

if (fs.existsSync(uploadsPath)) {
    const stats = fs.statSync(uploadsPath);
    console.log('   Is Directory:', stats.isDirectory());
    console.log('   Permissions:', stats.mode.toString(8).slice(-3));
}

// Check exams subdirectory
console.log('\n📁 Checking exams subdirectory...');
console.log('   Path:', examsPath);
console.log('   Exists:', fs.existsSync(examsPath));

if (fs.existsSync(examsPath)) {
    const stats = fs.statSync(examsPath);
    console.log('   Is Directory:', stats.isDirectory());
    console.log('   Permissions:', stats.mode.toString(8).slice(-3));

    // List files
    const files = fs.readdirSync(examsPath);
    console.log('   Files:', files.length);
    if (files.length > 0) {
        console.log('   File list:');
        files.forEach(file => {
            const filePath = path.join(examsPath, file);
            const fileStats = fs.statSync(filePath);
            console.log(`     - ${file} (${fileStats.size} bytes)`);
        });
    }
}

// Test write permissions
console.log('\n✍️  Testing write permissions...');
const testFile = path.join(examsPath, 'test-write.txt');
try {
    fs.writeFileSync(testFile, 'Test content');
    console.log('   ✅ Write test successful');
    fs.unlinkSync(testFile);
    console.log('   ✅ Delete test successful');
} catch (error) {
    console.log('   ❌ Write test failed:', error.message);
}

console.log('\n' + '='.repeat(50));
console.log('\n💡 Troubleshooting Tips:');
console.log('   1. Ensure the backend server is running');
console.log('   2. Check that the teacher is logged in');
console.log('   3. Verify the session is valid');
console.log('   4. Check browser console for upload errors');
console.log('   5. Check backend logs for upload requests\n');
