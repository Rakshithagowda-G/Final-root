import mongoose from 'mongoose';
import Class from './models/class.model.js';
import Student from './models/student.model.js';
import TeacherClassMap from './models/teacherClassMap.model.js';
import Subject from './models/subject.model.js';

const MONGO_URI = 'mongodb://127.0.0.1:27017/student_db';

async function fix() {
    try {
        await mongoose.connect(MONGO_URI);
        console.error('Connected to DB');

        let classes = await Class.find({});
        if (classes.length === 0) {
            console.error('No classes found, creating default ones...');
            const newClass = await Class.create({ name: 'Grade 8', academicYear: '2025-26' });
            classes = [newClass];
        }

        let subjects = await Subject.find({});
        if (subjects.length === 0) {
            console.error('No subjects found, creating default ones...');
            subjects = await Subject.insertMany([
                { name: 'Mathematics', code: 'MATH101' },
                { name: 'Science', code: 'SCI101' }
            ]);
        }

        const firstClassId = classes[0]._id;
        console.error(`Using Class: ${classes[0].name} (${firstClassId})`);

        // Ensure STU002 and STU003 are in this class
        const updateResult = await Student.updateMany(
            { studentId: { $in: ['STU001', 'STU002', 'STU003'] } },
            { $set: { classId: firstClassId } }
        );
        console.error(`Updated ${updateResult.modifiedCount} students to Class ${firstClassId}`);

        // Ensure assignments are linked to this class if they were created without it (legacy)
        const asgUpdate = await mongoose.model('Assignment').updateMany(
            { classId: { $exists: false } },
            { $set: { classId: firstClassId } }
        );
        console.error(`Updated ${asgUpdate.modifiedCount} legacy assignments.`);

        process.exit(0);
    } catch (err) {
        console.error('Fix failed:', err);
        process.exit(1);
    }
}

fix();
