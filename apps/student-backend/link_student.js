import mongoose from 'mongoose';
import Student from './models/student.model.js';
import TeacherClassMap from './models/teacherClassMap.model.js';
import Class from './models/class.model.js';

const MONGO_URI = 'mongodb://127.0.0.1:27017/student_db';

async function linkStudent() {
    await mongoose.connect(MONGO_URI);
    const map = await TeacherClassMap.findOne({});
    if (map) {
        console.log(`Linking Students to Class ID: ${map.classId}`);
        await Student.updateOne({ studentId: 'STU001' }, { $set: { classId: map.classId } });
        await Student.updateOne({ studentId: 'STU002' }, { $set: { classId: map.classId } });
        await Student.updateOne({ studentId: 'STU003' }, { $set: { classId: map.classId } });
        console.log('Done.');
    } else {
        console.log('No teacher maps found. Please ensure teacher is assigned to a class.');
    }
    process.exit(0);
}

linkStudent();
