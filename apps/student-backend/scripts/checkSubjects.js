import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Class from '../models/class.model.js';
import Subject from '../models/subject.model.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const checkData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");

        const classes = await Class.find();
        console.log("\nClasses in database:");
        console.table(classes.map(c => ({ _id: c._id, name: c.name, academicYear: c.academicYear })));

        const subjects = await Subject.find().populate('classId');
        console.log("\nSubjects in database:");
        console.table(subjects.map(s => ({
            _id: s._id,
            name: s.name,
            className: s.classId?.name || 'N/A'
        })));

        process.exit(0);
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
};

checkData();
