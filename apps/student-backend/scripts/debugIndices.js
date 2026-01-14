import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Student from '../models/student.model.js';

dotenv.config();

const debugIndices = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to DB:", process.env.MONGODB_URI);

        const indexes = await mongoose.connection.db.collection('students').indexes();
        console.log("Current indexes on 'students' collection:");
        console.log(JSON.stringify(indexes, null, 2));

        // Check if email_1 unique index exists
        const hasEmailIndex = indexes.find(idx => idx.name === 'email_1' || idx.key.email);

        if (hasEmailIndex) {
            console.log("\n!!! FOUND stray email_1 unique index. Dropping it now...");
            await mongoose.connection.db.collection('students').dropIndex(hasEmailIndex.name);
            console.log("Index dropped successfully.");
        } else {
            console.log("\nNo stray email index found.");
        }

        process.exit(0);
    } catch (error) {
        console.error("Debug failed:", error);
        process.exit(1);
    }
};

debugIndices();
