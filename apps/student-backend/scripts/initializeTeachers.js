import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import Teacher from '../models/teacher.model.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student_db';

const initializeTeachers = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(MONGO_URI);
        console.log('Connected.');

        // 1. Find or create a Teacher user
        let teacherUser = await User.findOne({ role: 'TEACHER' });

        if (!teacherUser) {
            console.log('No teacher user found, creating one...');
            teacherUser = await User.create({
                name: 'Test Teacher',
                email: 'teacher@test.com',
                passwordHash: 'password123', // Will be hashed by pre-save hook
                role: 'TEACHER',
                isActive: true
            });
            console.log('Created teacher user:', teacherUser.email);
        } else {
            console.log('Found existing teacher user:', teacherUser.email);
        }

        // 2. Create the Teacher domain profile if it doesn't exist
        let teacherProfile = await Teacher.findOne({ userId: teacherUser._id });

        if (!teacherProfile) {
            console.log('Creating teacher profile...');
            teacherProfile = await Teacher.create({
                userId: teacherUser._id,
                name: teacherUser.name,
                phone: '1234567890',
                designation: 'Senior Mathematics Teacher'
            });
            console.log('Created teacher profile for:', teacherProfile.name);
        } else {
            console.log('Teacher profile already exists for:', teacherProfile.name);
        }

        console.log('Initialization complete! The "teachers" collection should now be visible in Compass.');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

initializeTeachers();
