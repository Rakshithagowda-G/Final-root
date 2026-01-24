import mongoose from 'mongoose';
import Admin from './models/admin.model.js';
import Teacher from './models/teacher.model.js';
import Student from './models/student.model.js';
import Parent from './models/parent.model.js';
import User from './models/User.js';
import dotenv from 'dotenv';
dotenv.config();

const mongoUrl = process.env.MONGODB_URI || 'mongodb://localhost:27017/student_db';

async function check() {
    try {
        await mongoose.connect(mongoUrl);
        console.log('Connected to MongoDB');

        const userCount = await User.countDocuments();
        const adminCount = await Admin.countDocuments();
        const teacherCount = await Teacher.countDocuments();
        const studentCount = await Student.countDocuments();
        const parentCount = await Parent.countDocuments();

        console.log('--- Database Stats ---');
        console.log('Total Users (User model):', userCount);
        console.log('Admins:', adminCount);
        console.log('Teachers:', teacherCount);
        console.log('Students:', studentCount);
        console.log('Parents:', parentCount);

        if (adminCount > 0) {
            const sample = await Admin.findOne();
            console.log('Sample Admin:', sample);
        }
        if (teacherCount > 0) {
            const sample = await Teacher.findOne();
            console.log('Sample Teacher:', sample);
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

check();
