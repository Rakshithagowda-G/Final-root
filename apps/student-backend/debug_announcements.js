import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Student from './models/student.model.js';
import Announcement from './models/announcement.model.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student_db';

const debugAnnouncements = async () => {
    try {
        await mongoose.connect(MONGO_URI);

        console.log("--- STUDENTS ---");
        const students = await Student.find({}).limit(5).lean();
        students.forEach(s => {
            console.log(`Student: ${s.studentId}, Name: ${s.name}, ClassId: ${s.classId}, SchoolType: ${s.schoolType}, Class(Grade): ${s.class}`);
        });

        console.log("\n--- ANNOUNCEMENTS (Last 5) ---");
        const announcements = await Announcement.find({}).sort({ createdAt: -1 }).limit(10).lean();
        announcements.forEach(a => {
            console.log(`Announcement: ${a.title}, Role: ${a.issuedBy?.role}, ClassId: ${a.classId}, Target: ${a.target}, SchoolType: ${a.schoolType}`);
        });

        if (students.length > 0) {
            const s = students[0];
            const studentClassId = s.classId;
            const teacherQuery = {
                "issuedBy.role": "TEACHER",
                classId: studentClassId
            };
            const results = await Announcement.find(teacherQuery).lean();
            console.log(`\nMatching Teacher Announcements for ${s.studentId}: ${results.length}`);
            results.forEach(r => console.log(` - ${r.title}`));
        }

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

debugAnnouncements();
