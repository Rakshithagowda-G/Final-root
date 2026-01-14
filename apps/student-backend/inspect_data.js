import mongoose from 'mongoose';
import Announcement from './models/announcement.model.js';
import Student from './models/student.model.js';

const MONGO_URI = 'mongodb://127.0.0.1:27017/student_db';

const debug = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        const ann = await Announcement.findOne({}).lean();
        console.log("SAMPLE_ANNOUNCEMENT:", JSON.stringify(ann, null, 2));

        const stu = await Student.findOne({ studentId: 'STU001' }).lean();
        console.log("SAMPLE_STUDENT:", JSON.stringify(stu, null, 2));

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

debug();
