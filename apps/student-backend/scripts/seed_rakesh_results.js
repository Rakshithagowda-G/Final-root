
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const studentSchema = new mongoose.Schema({
    name: String,
    studentId: String,
}, { strict: false });

const Student = mongoose.models.Student || mongoose.model('Student', studentSchema);

const resultSnapshotSchema = new mongoose.Schema({
    studentId: { type: String, required: true },
    testName: { type: String, required: true },
    testMonth: { type: String, required: true },
    subjects: [{
        subjectName: { type: String, required: true },
        marks: { type: Number, required: true },
        maxMarks: { type: Number, required: true },
        minMarks: { type: Number, default: 35 }
    }],
    total: { type: Number, required: true },
    percentage: { type: Number, required: true },
    rank: { type: Number },
    remarks: { type: String },
    teacherName: { type: String },
    trend: { type: String },
    createdAt: { type: Date, default: Date.now }
});

const ResultSnapshot = mongoose.models.ResultSnapshot || mongoose.model('ResultSnapshot', resultSnapshotSchema, 'resultsnapshots');

async function seed() {
    try {
        console.log('Connecting to DB...');
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student_db');
        console.log('Connected.');

        const student = await Student.findOne({ name: { $regex: /Rakesh/i } });

        if (!student) {
            console.log('Error: Student "Rakesh" not found in DB.');
        } else {
            console.log(`Found student: ${student.name} (${student.studentId})`);

            const existing = await ResultSnapshot.findOne({ studentId: student.studentId });
            if (existing) {
                console.log('Result already exists for this student.');
            } else {
                const resultData = {
                    studentId: student.studentId,
                    testName: "Mid-Term Examination",
                    testMonth: "October",
                    subjects: [
                        { subjectName: "Mathematics", marks: 85, maxMarks: 100 },
                        { subjectName: "Science", marks: 78, maxMarks: 100 },
                        { subjectName: "English", marks: 88, maxMarks: 100 },
                        { subjectName: "Social Studies", marks: 92, maxMarks: 100 },
                        { subjectName: "Computer Science", marks: 95, maxMarks: 100 }
                    ],
                    total: 438,
                    percentage: 87.6,
                    rank: 5,
                    remarks: "Excellent performance! Keep it up.",
                    teacherName: "Mr. Sharma",
                    trend: "UP",
                    createdAt: new Date()
                };

                const newResult = new ResultSnapshot(resultData);
                await newResult.save();
                console.log('Successfully saved result for Rakesh.');
            }
        }

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

seed();
