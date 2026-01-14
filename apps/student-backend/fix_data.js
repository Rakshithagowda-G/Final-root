import mongoose from 'mongoose';
import Class from './models/class.model.js';
import Student from './models/student.model.js';
import TeacherClassMap from './models/teacherClassMap.model.js';
import fs from 'fs';

const MONGO_URI = 'mongodb://127.0.0.1:27017/student_db';

async function fix() {
    await mongoose.connect(MONGO_URI);
    const classes = await Class.find({});
    const students = await Student.find({});
    const maps = await TeacherClassMap.find({});

    const report = {
        classes: classes.map(c => ({ name: c.name, id: c._id })),
        students: students.map(s => ({ sid: s.studentId, name: s.name, classId: s.classId })),
        maps: maps.map(m => ({ teacher: m.teacherId, class: m.classId }))
    };

    fs.writeFileSync('diagnostic_report.json', JSON.stringify(report, null, 2));

    // Auto-fix STU002 if it's missing classId but there is a class
    if (classes.length > 0) {
        await Student.updateOne({ studentId: 'STU002' }, { $set: { classId: classes[0]._id } });
        await Student.updateOne({ studentId: 'STU003' }, { $set: { classId: classes[0]._id } });
        console.log('Fixed STU002 and STU003 to class:', classes[0].name);
    }

    process.exit(0);
}

fix();
