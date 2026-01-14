import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const checkUser = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");

        const email = 'rakshithag043@gmail.com';
        const user = await User.findOne({ email });

        if (!user) {
            console.log(`User with email ${email} NOT found.`);

            console.log("\nListing all users in database:");
            const allUsers = await User.find({}, 'email role name');
            console.table(allUsers.map(u => ({
                name: u.name,
                email: u.email,
                role: u.role
            })));
        } else {
            console.log("User found:");
            console.log(JSON.stringify(user, null, 2));
            console.log(`Is STUDENT: ${user.role === 'STUDENT'}`);
        }

        process.exit(0);
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
};

checkUser();
