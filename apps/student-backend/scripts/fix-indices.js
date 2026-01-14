import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const logFile = path.join(__dirname, 'fix-log.txt');

function log(msg) {
    console.log(msg);
    fs.appendFileSync(logFile, msg + '\n');
}

dotenv.config({ path: path.join(__dirname, '../.env') });

const fixIndices = async () => {
    try {
        if (fs.existsSync(logFile)) fs.unlinkSync(logFile);

        const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/student_db';
        log(`Connecting to: ${uri}`);

        await mongoose.connect(uri);
        log('Connected to MongoDB');

        const db = mongoose.connection.db;
        const collection = db.collection('students');

        log('Checking indices for "students" collection...');
        const indexes = await collection.indexes();
        log('Current indexes: ' + JSON.stringify(indexes.map(i => i.name)));

        if (indexes.some(i => i.name === 'email_1')) {
            log('Dropping index "email_1"...');
            await collection.dropIndex('email_1');
            log('Index "email_1" dropped successfully.');
        } else {
            log('Index "email_1" not found.');
        }

        await mongoose.disconnect();
        log('Disconnected from MongoDB');
    } catch (error) {
        log('Error fixing indices: ' + error.message);
    }
};

fixIndices();
