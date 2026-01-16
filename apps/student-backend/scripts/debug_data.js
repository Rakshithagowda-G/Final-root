
const mongoose = require('mongoose');
require('dotenv').config();

const studentSchema = new mongoose.Schema({}, { strict: false });
const Student = mongoose.model('Student', studentSchema);

const resultSchema = new mongoose.Schema({}, { strict: false });
const Result = mongoose.model('ResultSnapshot', resultSchema, 'resultsnapshots'); // Note: Collection name might be pluralized differently, checking default

// Also check 'results' collection just in case
const Result2 = mongoose.model('Result', resultSchema, 'results');

async function checkData() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school-erp');
        console.log('Connected to DB');

        const students = await Student.find({}, 'name studentId _id');
        console.log('\n--- STUDENTS ---');
        console.table(students.map(s => ({ _id: s._id.toString(), name: s.name, studentId: s.studentId })));

        const results = await Result.find({}, 'studentId testName total');
        console.log('\n--- RESULTS (resultsnapshots) ---');
        if (results.length > 0) {
            console.table(results.map(r => ({ studentId: r.studentId, testName: r.testName, total: r.total })));
        } else {
            console.log("No documents in 'resultsnapshots' collection.");
        }

        const results2 = await Result2.find({}, 'studentId testName total');
        console.log('\n--- RESULTS (results) ---');
        if (results2.length > 0) {
            console.table(results2.map(r => ({ studentId: r.studentId, testName: r.testName, total: r.total })));
        } else {
            console.log("No documents in 'results' collection.");
        }

    } catch (err) {
        console.error(err);
    } finally {
        mongoose.connection.close();
    }
}

checkData();
