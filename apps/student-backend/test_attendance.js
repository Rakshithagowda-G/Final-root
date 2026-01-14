import mongoose from 'mongoose';
import Attendance from './models/attendance.model.js';
import Submission from './models/submission.model.js';
import Assignment from './models/assignment.model.js';
import Teacher from './models/teacher.model.js';
import Student from './models/student.model.js';
import Class from './models/class.model.js';
import Subject from './models/subject.model.js';
import dotenv from 'dotenv';

dotenv.config();

async function testAttendanceTrigger() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");

        // 1. Get/Create sample data
        let teacher = await Teacher.findOne();
        let student = await Student.findOne();
        let cls = await Class.findOne();
        let subject = await Subject.findOne();

        if (!teacher || !student || !cls || !subject) {
            console.error("Missing seed data. Please run seeds first.");
            process.exit(1);
        }

        // 2. Create an assignment (Created NOW)
        const assignment = new Assignment({
            teacherId: teacher._id,
            classId: cls._id,
            subjectId: subject._id,
            title: "Test Attendance Assignment",
            dueDate: new Date(Date.now() + 86400000), // 1 day later
            status: "Active"
        });
        await assignment.save();
        console.log("Created assignment:", assignment._id);

        // 3. Create a submission
        const submission = new Submission({
            assignmentId: assignment._id,
            studentId: student._id,
            status: "Submitted"
        });
        await submission.save();
        console.log("Created submission:", submission._id);

        // 4. Simulate reviewSubmission logic (within 24h)
        const action = 'approve';
        submission.status = action === 'approve' ? 'Approved' : 'Declined';
        await submission.save();

        const now = new Date();
        const creationDate = new Date(assignment.createdAt);
        const diffInHours = (now - creationDate) / (1000 * 60 * 60);

        let attendanceStatus = 'ABSENT';
        if (submission.status === 'Approved' && diffInHours <= 24) {
            attendanceStatus = 'PRESENT';
        }

        await Attendance.findOneAndUpdate(
            { studentId: submission.studentId, assignmentId: assignment._id },
            {
                teacherId: teacher._id,
                classId: assignment.classId,
                subjectId: assignment.subjectId,
                status: attendanceStatus,
                attendanceDate: now
            },
            { upsert: true, new: true }
        );

        // 5. Verify attendance record
        const attendance = await Attendance.findOne({ assignmentId: assignment._id, studentId: student._id });
        console.log("Attendance Record Found:", attendance);
        console.log("Expected status: PRESENT. Actual status:", attendance.status);

        // 6. Cleanup (optional)
        // await Attendance.deleteOne({ _id: attendance._id });
        // await Submission.deleteOne({ _id: submission._id });
        // await Assignment.deleteOne({ _id: assignment._id });

        process.exit(0);
    } catch (error) {
        console.error("Test Error:", error);
        process.exit(1);
    }
}

testAttendanceTrigger();
