import mongoose from 'mongoose';
import Announcement from './models/announcement.model.js';
import Student from './models/student.model.js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

async function diagnose() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const student = await Student.findOne({ studentId: 'STU001' }).lean();
        console.log('Student STU001:', JSON.stringify(student, null, 2));

        if (student) {
            const studentClassId = student.classId;
            console.log('Searching for announcements with classId:', studentClassId);

            const teacherAns = await Announcement.find({
                "issuedBy.role": "TEACHER",
                classId: studentClassId
            }).lean();
            console.log('Teacher Announcements for STU001 Class:', JSON.stringify(teacherAns, null, 2));

            const allAns = await Announcement.find({}).limit(5).lean();
            console.log('Sample Announcements (All):', JSON.stringify(allAns, null, 2));
        }

        process.exit(0);
    } catch (error) {
        console.error('Diagnosis Error:', error);
        process.exit(1);
    }
}

diagnose();
