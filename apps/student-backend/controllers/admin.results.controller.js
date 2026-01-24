import Student from '../models/student.model.js';
import Exam from '../models/exam.model.js';
import ExamSubmission from '../models/examSubmission.model.js';
import Class from '../models/class.model.js';

/**
 * Helper to calculate grade based on percentage
 */
const calculateGrade = (percentage) => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B+';
    if (percentage >= 60) return 'B';
    if (percentage >= 50) return 'C';
    if (percentage >= 40) return 'D';
    return 'F';
};

/**
 * GET /api/admin/results/class/:classId
 * Fetches latest class-wise exam results and statistics.
 */
export const getClassWiseResults = async (req, res) => {
    try {
        const { classId } = req.params;

        // 1. Verify class exists
        const targetClass = await Class.findById(classId);
        if (!targetClass) {
            return res.status(404).json({ success: false, message: 'Class not found' });
        }

        // 2. Fetch all students in the class
        const studentsInClass = await Student.find({ classId }).sort({ name: 1 });
        if (studentsInClass.length === 0) {
            return res.status(200).json({
                success: true,
                class: targetClass.name,
                summary: {
                    totalStudents: 0,
                    passedStudents: 0,
                    passPercentage: 0
                },
                students: []
            });
        }

        // 3. Find the latest published exam group for this class
        const latestExam = await Exam.findOne({
            classId,
            status: 'Results Published'
        }).sort({ startTime: -1, unitTestOrder: -1 });

        if (!latestExam || !latestExam.unitTestName) {
            // No published results yet for this class
            return res.status(200).json({
                success: true,
                class: targetClass.name,
                summary: {
                    totalStudents: studentsInClass.length,
                    passedStudents: 0,
                    passPercentage: 0
                },
                students: studentsInClass.map(s => ({
                    studentId: s.studentId,
                    name: s.name,
                    class: targetClass.name,
                    totalPercentage: 0,
                    result: 'N/A'
                }))
            });
        }

        const testGroupName = latestExam.unitTestName;

        // 4. Fetch all exams in this test group
        const groupExams = await Exam.find({
            classId,
            unitTestName: testGroupName,
            status: 'Results Published'
        });

        const examIds = groupExams.map(e => e._id);
        const totalPossibleMarks = groupExams.reduce((sum, e) => sum + (e.totalMarks || 0), 0);

        // 5. Process each student's results
        let passedCount = 0;
        const studentResults = await Promise.all(studentsInClass.map(async (student) => {
            const submissions = await ExamSubmission.find({
                studentId: student._id,
                examId: { $in: examIds }
            });

            const marksObtained = submissions.reduce((sum, s) => sum + (s.marksObtained || 0), 0);
            const percentage = totalPossibleMarks > 0 ? (marksObtained / totalPossibleMarks) * 100 : 0;
            const isPass = percentage >= 35; // Default pass mark assumption from requirement

            if (isPass) passedCount++;

            return {
                studentId: student.studentId,
                name: student.name,
                class: targetClass.name,
                totalPercentage: Math.round(percentage * 10) / 10,
                result: isPass ? 'Pass' : 'Fail'
            };
        }));

        // 6. Calculate summary
        const totalStudents = studentsInClass.length;
        const passPercentage = totalStudents > 0 ? Math.round((passedCount / totalStudents) * 100) : 0;

        res.status(200).json({
            success: true,
            class: targetClass.name,
            summary: {
                totalStudents,
                passedStudents: passedCount,
                passPercentage
            },
            students: studentResults
        });

    } catch (error) {
        console.error('Error fetching class-wise results:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};
