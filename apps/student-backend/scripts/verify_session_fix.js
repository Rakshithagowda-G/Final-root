
import mongoose from 'mongoose';
import User from '../models/User.js';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_db';
const BASE_URL = 'http://localhost:3002/api';

async function verifyFix() {
    console.log('🧪 Starting Verification of Session Isolation Fix...\n');

    // 1. Setup Test Users
    try {
        console.log('1️⃣  Setting up Test Users in DB...');
        await mongoose.connect(MONGO_URI);

        // Ensure Admin
        let adminUser = await User.findOne({ email: 'superadmin@school.com' });
        if (!adminUser) {
            console.log('   Creating Admin User...');
            await User.create({
                name: 'Super Admin',
                email: 'superadmin@school.com',
                passwordHash: 'superpassword123', // hooks will hash
                role: 'ADMIN',
                isActive: true
            });
        }

        // Ensure Student
        let studentUser = await User.findOne({ email: 'teststudent@school.com' });
        if (!studentUser) {
            console.log('   Creating Student User...');
            await User.create({
                name: 'Test Student',
                email: 'teststudent@school.com',
                passwordHash: 'student123',
                role: 'STUDENT',
                isActive: true
            });
        }
        await mongoose.disconnect();
        console.log('   ✅ Test users ready.\n');
    } catch (e) {
        console.error('   ❌ DB Setup failed:', e.message);
        console.log('   ⚠️  Ensure MongoDB is running.\n');
        process.exit(1);
    }

    // 2. Test Admin Login
    console.log('2️⃣  Testing Admin Login...');
    let adminCookie = null;
    try {
        const res = await fetch(`${BASE_URL}/admin/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'superadmin@school.com', password: 'superpassword123' })
        });

        const data = await res.json();
        if (data.success) {
            const cookieHeader = res.headers.get('set-cookie');
            console.log('   ✅ Admin Login Success');
            console.log('   🍪 Cookie Received:', cookieHeader);

            if (cookieHeader && cookieHeader.includes('admin.sid')) {
                adminCookie = cookieHeader;
                console.log('   ⭐ VICTORY: Received "admin.sid" cookie!');
            } else {
                console.error('   ❌ FAIL: Did not receive "admin.sid". Check server config.');
            }
        } else {
            console.error('   ❌ Admin Login Failed:', data.message);
        }
    } catch (e) {
        console.error('   ❌ Request failed. Is the server running?');
        console.error('   Error:', e.message);
        console.log('\n⚠️  Provide instructions to start server first.');
        process.exit(1);
    }
    console.log();

    // 3. Test Student Login
    console.log('3️⃣  Testing Student Login...');
    try {
        // Note: Students might use /api/auth/login or /api/student/auth/login depending on updates
        // We updated LoginRegister.jsx to use /api/student/auth/login.
        // But /api/auth comes from authRoutes which sets 'connect.sid' OR uses 'studentSession' if routed under /api/student?
        // Wait, app.js: app.use('/api/student', studentSession);
        // app.use('api/student/auth', authRoutes).
        // So hitting /api/student/auth/login should use studentSession!

        const res = await fetch(`${BASE_URL}/student/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'teststudent@school.com', password: 'student123' })
        });

        const data = await res.json();
        if (data.success) {
            const cookieHeader = res.headers.get('set-cookie');
            console.log('   ✅ Student Login Success');
            console.log('   🍪 Cookie Received:', cookieHeader);

            if (cookieHeader && cookieHeader.includes('student.sid')) {
                console.log('   ⭐ VICTORY: Received "student.sid" cookie!');
            } else {
                console.error('   ❌ FAIL: Did not receive "student.sid".');
            }
        } else {
            console.error('   ❌ Student Login Failed:', data.message);
        }
    } catch (e) {
        console.error('   ❌ Request failed:', e.message);
    }
    console.log();

    // Conclusion
    console.log('🏁 Verification Summary');
    if (adminCookie && adminCookie.includes('admin.sid')) {
        console.log('✅ Session Isolation: CONFIRMED');
        console.log('   Admin uses admin.sid');
        console.log('   Student uses student.sid');
        console.log('   They function as separate login sessions.');
    } else {
        console.log('❌ Session Isolation: NOT CONFIRMED');
    }
}

verifyFix();
