import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Assignment from './models/assignment.model.js';
import Submission from './models/submission.model.js';
import Teacher from './models/teacher.model.js';
import Student from './models/student.model.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/lms';

async function diagnoseSubmissions() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB\n');

        // 1. Count total assignments
        const totalAssignments = await Assignment.countDocuments();
        console.log(`📋 Total Assignments: ${totalAssignments}`);

        // 2. Count total submissions
        const totalSubmissions = await Submission.countDocuments();
        console.log(`📝 Total Submissions: ${totalSubmissions}\n`);

        if (totalSubmissions === 0) {
            console.log('❌ NO SUBMISSIONS FOUND IN DATABASE');
            console.log('Students need to submit assignments first!\n');
        } else {
            // 3. Show sample submissions
            const sampleSubmissions = await Submission.find().limit(3).lean();
            console.log('=== SAMPLE SUBMISSIONS ===');
            sampleSubmissions.forEach((sub, idx) => {
                console.log(`\nSubmission ${idx + 1}:`);
                console.log('  _id:', sub._id);
                console.log('  assignmentId:', sub.assignmentId);
                console.log('  studentId:', sub.studentId);
                console.log('  status:', sub.status);
                console.log('  submissionDate:', sub.submissionDate);
            });

            // 4. Check if assignmentIds in submissions match actual assignments
            console.log('\n=== CHECKING ASSIGNMENT LINKAGE ===');
            for (const sub of sampleSubmissions) {
                const assignment = await Assignment.findById(sub.assignmentId);
                if (assignment) {
                    console.log(`✅ Submission ${sub._id} → Assignment "${assignment.title}" (${assignment._id})`);
                } else {
                    console.log(`❌ Submission ${sub._id} → Assignment NOT FOUND (${sub.assignmentId})`);
                }
            }

            // 5. Check student population
            console.log('\n=== CHECKING STUDENT LINKAGE ===');
            for (const sub of sampleSubmissions) {
                const student = await Student.findById(sub.studentId);
                if (student) {
                    console.log(`✅ Submission ${sub._id} → Student "${student.name}" (${student.studentId})`);
                } else {
                    console.log(`❌ Submission ${sub._id} → Student NOT FOUND (${sub.studentId})`);
                }
            }

            // 6. Group submissions by assignment
            console.log('\n=== SUBMISSIONS PER ASSIGNMENT ===');
            const submissionsByAssignment = await Submission.aggregate([
                {
                    $group: {
                        _id: '$assignmentId',
                        count: { $sum: 1 }
                    }
                }
            ]);

            for (const group of submissionsByAssignment) {
                const assignment = await Assignment.findById(group._id);
                if (assignment) {
                    const teacher = await Teacher.findById(assignment.teacherId);
                    console.log(`\nAssignment: "${assignment.title}"`);
                    console.log(`  _id: ${assignment._id}`);
                    console.log(`  Teacher: ${teacher?.name || 'Unknown'} (${assignment.teacherId})`);
                    console.log(`  Submissions: ${group.count}`);
                } else {
                    console.log(`\nOrphaned submissions for assignment ${group._id}: ${group.count}`);
                }
            }
        }

        // 7. Show all teachers
        console.log('\n=== TEACHERS IN SYSTEM ===');
        const teachers = await Teacher.find().populate('userId', 'email');
        teachers.forEach(t => {
            console.log(`Teacher: ${t.name} (${t._id})`);
            console.log(`  Email: ${t.userId?.email || 'N/A'}`);
        });

        console.log('\n✅ Diagnosis complete!');
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

diagnoseSubmissions();
