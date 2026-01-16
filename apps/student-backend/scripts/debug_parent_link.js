
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

// Import Models
import Parent from '../models/parent.model.js';
import Student from '../models/student.model.js';
import Attendance from '../models/attendance.model.js';
import Exam from '../models/exam.model.js';
import ExamSubmission from '../models/examSubmission.model.js';
import Assignment from '../models/assignment.model.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const debug = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // 1. Find Parents
        const parents = await Parent.find().populate('studentIds');
        console.log(`\nFound ${parents.length} Parents.`);

        for (const p of parents) {
            console.log(`\nParent: ${p.name} (${p.phone})`);
            console.log(`Linked Students: ${p.studentIds.length}`);

            for (const s of p.studentIds) {
                console.log(`  - Student: ${s.name} (ID: ${s.studentId}, _id: ${s._id}) (ClassId: ${s.classId})`);

                // Check Attendance
                const attendanceCount = await Attendance.countDocuments({ studentId: s._id });
                const assignmentCount = await Assignment.countDocuments({ classId: s.classId });
                console.log(`    > Attendance Records: ${attendanceCount}`);
                console.log(`    > Active Assignments: ${assignmentCount}`);

                // Check Results
                const submissions = await ExamSubmission.countDocuments({ studentId: s._id });
                console.log(`    > Exam Submissions: ${submissions}`);
            }
        }

        // 2. Check if there are other students with data NOT linked
        const allStudents = await Student.find();
        console.log(`\nTotal Students in DB: ${allStudents.length}`);

        // Check for "Rakesh" specifically
        const rakeshs = await Student.find({ name: /rakesh/i });
        console.log(`\nFound ${rakeshs.length} students named "Rakesh":`);
        for (const r of rakeshs) {
            const isLinked = parents.some(p => p.studentIds.some(s => s._id.toString() === r._id.toString()));
            const att = await Attendance.countDocuments({ studentId: r._id });
            console.log(`  - ${r.name} (${r.studentId}) Linked? ${isLinked}. Attendance: ${att}`);
        }

    } catch (error) {
        console.error('Debug Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

debug();
