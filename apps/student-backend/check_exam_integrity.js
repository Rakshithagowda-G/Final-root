import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Exam from './models/exam.model.js';
import Subject from './models/subject.model.js';

dotenv.config();

const checkIntegrity = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const exams = await Exam.find().populate('subjectId');

        let issues = 0;
        exams.forEach(exam => {
            if (!exam.subjectId) {
                console.log(`❌ Exam "${exam.title}" (${exam._id}) has missing Subject ID!`);
                issues++;
            }
        });

        if (issues === 0) {
            console.log('✅ All exams have valid subjects.');
        } else {
            console.log(`⚠️ Found ${issues} exams with missing subjects. The API fix handles this, but data should be cleaned.`);
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkIntegrity();
