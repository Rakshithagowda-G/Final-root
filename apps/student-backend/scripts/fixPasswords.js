import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const fixPasswords = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");

        // Find all student users
        const students = await User.find({ role: 'STUDENT' }).select('+passwordHash');
        console.log(`Found ${students.length} students to fix.`);

        for (const student of students) {
            // If the passwordHash doesn't look like a bcrypt hash (starts with $2a$ or $2b$), fix it
            if (!student.passwordHash.startsWith('$2')) {
                console.log(`Fixing password for ${student.email}...`);
                // The pre-save hook in User.js will now hash this!
                student.passwordHash = 'Student@123'; // Reset to default for testing
                await student.save();
                console.log(`Updated ${student.email}`);
            } else {
                console.log(`${student.email} already has a hashed password.`);
            }
        }

        console.log("Done fixing passwords.");
        process.exit(0);
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
};

fixPasswords();
