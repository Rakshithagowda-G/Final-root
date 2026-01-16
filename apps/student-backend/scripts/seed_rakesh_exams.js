
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

// Define schemas as needed for seeding
const studentSchema = new mongoose.Schema({}, { strict: false });
const Student = mongoose.models.Student || mongoose.model('Student', studentSchema);

const classSchema = new mongoose.Schema({}, { strict: false });
const Class = mongoose.models.Class || mongoose.model('Class', classSchema);

const subjectSchema = new mongoose.Schema({}, { strict: false });
const Subject = mongoose.models.Subject || mongoose.model('Subject', subjectSchema);

const examSchema = new mongoose.Schema({
    title: String,
    unitTestName: String,
    status: String,
    startTime: Date,
    endTime: Date,
    totalMarks: Number,
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
    // other fields optional/default
}, { strict: false });
const Exam = mongoose.models.Exam || mongoose.model('Exam', examSchema);

const examSubmissionSchema = new mongoose.Schema({
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    marksObtained: Number,
    isFinalized: Boolean,
    status: String,
    submissionDate: Date,
    remarks: String
}, { strict: false });
const ExamSubmission = mongoose.models.ExamSubmission || mongoose.model('ExamSubmission', examSubmissionSchema);

async function seed() {
    try {
        console.log('Connecting to DB...');
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student_db');
        console.log('Connected to ' + mongoose.connection.name);

        // 1. Find Student Rakesh
        const student = await Student.findOne({ name: { $regex: /Rakesh/i } });
        if (!student) {
            console.log('Student Rakesh not found. Cannot seed.');
            return;
        }
        console.log(`Found Student: ${student.name} (ID: ${student.studentId}, ClassID: ${student.classId})`);

        // 2. Find Subjects
        // We'll assume subjects exist. If not, we'll need to create dummy ones or just pick randoms.
        let subjects = await Subject.find({});
        if (subjects.length === 0) {
            console.log('No subjects found. Creating dummy subjects...');
            const subNames = ['Mathematics', 'Science', 'English', 'Social Studies', 'Computer Science'];
            for (const name of subNames) {
                const s = await Subject.create({ name, code: name.substring(0, 3).toUpperCase() });
                subjects.push(s);
            }
        }

        // 3. Create Exams (Unit Test 1)
        const unitTestName = "Unit Test 1 - Fall 2025";

        // Remove existing exams for this unit test for this class (cleanup)
        // Ensure strictly strict cleanup to prevent duplicates
        const existingExams = await Exam.find({ classId: student.classId, unitTestName });
        if (existingExams.length > 0) {
            console.log(`Found ${existingExams.length} existing exams for ${unitTestName}. Cleaning up...`);
            const examIds = existingExams.map(e => e._id);
            await ExamSubmission.deleteMany({ examId: { $in: examIds }, studentId: student._id });
            await Exam.deleteMany({ _id: { $in: examIds } });
        }

        console.log('Creating Exams and Submissions...');

        const marksData = [
            { subject: 'Mathematics', marks: 88, max: 100 },
            { subject: 'Science', marks: 76, max: 100 },
            { subject: 'English', marks: 92, max: 100 },
            { subject: 'Social Studies', marks: 85, max: 100 }
        ];

        for (const data of marksData) {
            // Find subject
            let subject = subjects.find(s => s.name.includes(data.subject));
            if (!subject) subject = subjects[0]; // Fallback

            // Create Exam
            const exam = await Exam.create({
                title: `${data.subject} - Term 1`,
                unitTestName: unitTestName,
                status: 'Results Published',
                startTime: new Date(Date.now() - 86400000 * 10), // 10 days ago
                endTime: new Date(Date.now() - 86400000 * 10 + 3600000),
                totalMarks: data.max,
                classId: student.classId,
                subjectId: subject._id,
                unitTestOrder: 1
            });

            // Create Submission
            await ExamSubmission.create({
                examId: exam._id,
                studentId: student._id,
                marksObtained: data.marks,
                isFinalized: true,
                status: 'Evaluated',
                submissionDate: new Date(Date.now() - 86400000 * 9),
                remarks: "Good effort!"
            });

            console.log(`Created Result: ${data.subject} (${data.marks}/${data.max})`);
        }

        console.log('Seeding Complete. Parent Dashboard should now show these results derived from Exam/Submission collections.');

    } catch (error) {
        console.error('Seeding Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

seed();
