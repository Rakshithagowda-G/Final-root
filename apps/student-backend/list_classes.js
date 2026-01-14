import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Class from './models/class.model.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student_db';

const listClasses = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        const classes = await Class.find({});
        console.log('CLASSES_IN_DB:', JSON.stringify(classes));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

listClasses();
