import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Student from './models/student.model.js';
import Teacher from './models/teacher.model.js';
import Class from './models/class.model.js';
import Subject from './models/subject.model.js';
import TeacherClassMap from './models/teacherClassMap.model.js';

const MONGO_URI = 'mongodb://127.0.0.1:27017/student_db';

const checkData = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        const classes = await Class.find({});
        console.error('--- CLASSES ---');
        classes.forEach(c => console.error(`${c.name} (${c._id})`));

        const subjects = await Subject.find({});
        console.error('--- SUBJECTS ---');
        subjects.forEach(s => console.error(`${s.name} (${s._id})`));

        const students = await Student.find({});
        console.error('--- STUDENTS ---');
        students.forEach(s => console.error(`${s.studentId}: ${s.name} - ClassId: ${s.classId}`));

        const maps = await TeacherClassMap.find({});
        console.error('--- TEACHER MAPS ---');
        maps.forEach(m => console.error(`Teacher: ${m.teacherId}, Class: ${m.classId}, Subject: ${m.subjectId}`));

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

checkData();
