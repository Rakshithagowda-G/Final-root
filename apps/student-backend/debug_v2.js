import mongoose from 'mongoose';
import Student from './models/student.model.js';
import Announcement from './models/announcement.model.js';
import Class from './models/class.model.js';

const MONGO_URI = 'mongodb://127.0.0.1:27017/student_db';

const debug = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoDB");

        const students = await Student.find({}).lean();
        console.log(`\nFound ${students.length} students`);
        students.forEach(s => {
            console.log(`Student ID: ${s.studentId}, Name: ${s.name}, ClassId: ${s.classId}, SchoolType: ${s.schoolType}`);
        });

        const announcements = await Announcement.find({}).lean();
        console.log(`\nFound ${announcements.length} announcements`);
        announcements.forEach(a => {
            console.log(`Title: ${a.title}, Role: ${a.issuedBy?.role}, ClassId: ${a.classId}, Target: ${a.target}`);
        });

        if (students.length > 0) {
            const student = students.find(s => s.studentId === 'STU001') || students[0];
            console.log(`\nTesting for student: ${student.studentId} (ClassId: ${student.classId})`);

            const teacherQuery = {
                "issuedBy.role": "TEACHER",
                classId: student.classId
            };
            const teacherResults = await Announcement.find(teacherQuery).lean();
            console.log(`Teacher Announcements found: ${teacherResults.length}`);

            const adminQuery = {
                "issuedBy.role": "ADMIN"
            };
            const adminResults = await Announcement.find(adminQuery).lean();
            console.log(`Admin Announcements found (all): ${adminResults.length}`);
        }

        process.exit(0);
    } catch (err) {
        console.error("Debug Error:", err);
        process.exit(1);
    }
};

debug();
