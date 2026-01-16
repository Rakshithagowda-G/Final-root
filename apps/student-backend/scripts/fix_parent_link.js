
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

// Import Models
import Parent from '../models/parent.model.js';
import Student from '../models/student.model.js';
import Attendance from '../models/attendance.model.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const fixLink = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // 1. Find the student with data
        // We look for student with attendance records
        const students = await Student.find();
        let bestStudent = null;
        let maxRecords = 0;

        for (const s of students) {
            const count = await Attendance.countDocuments({ studentId: s._id });
            if (count > maxRecords) {
                maxRecords = count;
                bestStudent = s;
            }
        }

        if (!bestStudent) {
            console.log("❌ No student found with attendance data!");
            // Try finding Rakesh by name as fallback
            bestStudent = await Student.findOne({ name: /rakesh/i });
        }

        if (!bestStudent) {
            console.log("❌ No student found at all!");
            return;
        }

        console.log(`✅ Best Student: ${bestStudent.name} (${bestStudent.studentId}) with ${maxRecords} attendance records.`);

        // 2. Find the Parent (Assuming only one or specific one)
        const parent = await Parent.findOne(); // Just get the first parent
        if (!parent) {
            console.log("❌ No parent found!");
            return;
        }

        console.log(`✅ Found Parent: ${parent.name}`);

        // 3. Link them
        // Check if already linked
        const isLinked = parent.studentIds.some(id => id.toString() === bestStudent._id.toString());
        if (!isLinked) {
            parent.studentIds.push(bestStudent._id);
            await parent.save();
            console.log(`🎉 Linked Parent to Student ${bestStudent.name}`);
        } else {
            console.log(`ℹ️ Parent already linked to ${bestStudent.name}`);
        }

    } catch (error) {
        console.error('Fix Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

fixLink();
