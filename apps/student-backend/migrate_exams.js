import mongoose from 'mongoose';
import Exam from './models/exam.model.js';
import dotenv from 'dotenv';

dotenv.config();

const migrateExams = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student_db');
        console.log("Connected to MongoDB at mongodb://127.0.0.1:27017/student_db");

        // Exams with PDFs -> SCHEDULED
        const scheduledCount = await Exam.updateMany(
            { questionPaperUrl: { $exists: true, $ne: "" } },
            { $set: { status: 'SCHEDULED' } }
        );
        console.log(`Updated ${scheduledCount.modifiedCount} exams to SCHEDULED`);

        // Exams without PDFs -> QUESTION_PENDING
        const pendingCount = await Exam.updateMany(
            {
                $or: [
                    { questionPaperUrl: { $exists: false } },
                    { questionPaperUrl: "" }
                ]
            },
            { $set: { status: 'QUESTION_PENDING' } }
        );
        console.log(`Updated ${pendingCount.modifiedCount} exams to QUESTION_PENDING`);

        console.log("Migration completed successfully");
        process.exit(0);
    } catch (error) {
        console.error("Migration failed:", error);
        process.exit(1);
    }
};

migrateExams();
