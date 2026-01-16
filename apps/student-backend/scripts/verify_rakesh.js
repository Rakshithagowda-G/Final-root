
import mongoose from 'mongoose';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

const resultSnapshotSchema = new mongoose.Schema({}, { strict: false });
const ResultSnapshot = mongoose.models.ResultSnapshot || mongoose.model('ResultSnapshot', resultSnapshotSchema, 'resultsnapshots');

async function verify() {
    let output = '';
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student_db');

        // Use regex for flexible matching if needed, or just list all unique studentIds in results
        const results = await ResultSnapshot.find({}, 'studentId testName total');

        output += `Count: ${results.length}\n`;
        output += `Results: ${JSON.stringify(results, null, 2)}\n`;

    } catch (err) {
        output += `Error: ${err.message}\n`;
    } finally {
        await mongoose.disconnect();
        fs.writeFileSync('verify_output.txt', output);
        // Also print to console
        console.log(output);
    }
}

verify();
