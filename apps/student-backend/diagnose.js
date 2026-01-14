import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Student from './models/student.model.js';
import Teacher from './models/teacher.model.js';
import Class from './models/class.model.js';
import Assignment from './models/assignment.model.js';
import TeacherClassMap from './models/teacherClassMap.model.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student_db';

const diagnoseMissingAssignments = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to DB');

        const sid = 'STU002'; // Middle school default
        const student = await Student.findOne({ studentId: sid }).populate('classId');

        if (!student) {
            console.log(`DIAGNOSTIC: Student ${sid} NOT FOUND.`);
        } else {
            console.log(`DIAGNOSTIC: Student ${sid} (${student.name}) is in class: ${student.classId?.name || 'NONE'} (ID: ${student.classId?._id || 'N/A'})`);
        }

        const teachers = await Teacher.find({});
        console.log(`DIAGNOSTIC: Found ${teachers.length} teachers.`);

        for (const teacher of teachers) {
            const maps = await TeacherClassMap.find({ teacherId: teacher._id }).populate('classId').populate('subjectId');
            console.log(`Teacher ${teacher.name} teaches:`);
            maps.forEach(m => {
                console.log(` - Class: ${m.classId?.name} (ID: ${m.classId?._id}), Subject: ${m.subjectId?.name}`);
            });
        }

        const totalAssignments = await Assignment.countDocuments({});
        const classAssignments = student ? await Assignment.find({ classId: student.classId }).lean() : [];

        console.log(`DIAGNOSTIC: Total assignments in DB: ${totalAssignments}`);
        console.log(`DIAGNOSTIC: Assignments for Student Class (${student?.classId?.name}): ${classAssignments.length}`);

        if (classAssignments.length > 0) {
            console.log('Data of one assignment:', JSON.stringify(classAssignments[0], null, 2));
        }

        process.exit(0);
    } catch (error) {
        console.error('Diagnostic error:', error);
        process.exit(1);
    }
};

diagnoseMissingAssignments();
