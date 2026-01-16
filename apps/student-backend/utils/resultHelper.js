import Exam from '../models/exam.model.js';
import ExamSubmission from '../models/examSubmission.model.js';
import Student from '../models/student.model.js';

export const calculateStudentResults = async (studentId) => {
    try {
        const student = await Student.findById(studentId);
        if (!student) throw new Error("Student not found");

        // 1. Find the most recently published exam to establish the "latest unit test"
        // 1. Find the most recently published exam to establish the "latest unit test"
        const latestExam = await Exam.findOne({
            classId: student.classId,
            status: 'Results Published',
            startTime: { $gte: student.createdAt }
        }).sort({ unitTestOrder: -1, endTime: -1 });

        if (!latestExam) {
            return null; // No results
        }

        // Identify the Unit Test Name (fallback to title)
        const currentUnitTestName = latestExam.unitTestName || latestExam.title;

        // 2. Find ALL exams in this Unit Test for this class
        const relatedExams = await Exam.find({
            classId: student.classId,
            status: 'Results Published',
            startTime: { $gte: student.createdAt },
            $or: [
                { unitTestName: currentUnitTestName },
                { title: currentUnitTestName }
            ]
        }).populate('subjectId', 'name');

        // 3. Fetch submissions for these exams
        const examIds = relatedExams.map(e => e._id);
        const submissions = await ExamSubmission.find({
            examId: { $in: examIds },
            studentId: student._id
        });

        // 4. Construct the Result Card (Aggregation)
        let totalObtained = 0;
        let totalMax = 0;

        const subjectResults = relatedExams.map(exam => {
            const sub = submissions.find(s => s.examId.toString() === exam._id.toString());
            const marks = sub ? sub.marksObtained : 0;

            totalObtained += marks;
            totalMax += exam.totalMarks;

            return {
                _id: exam._id,
                subjectId: exam.subjectId?._id,
                subjectName: exam.subjectId ? exam.subjectId.name : exam.title,
                marks: marks,
                maxMarks: exam.totalMarks,
                percentage: exam.totalMarks > 0 ? (marks / exam.totalMarks) * 100 : 0,
                grade: calculateGrade(exam.totalMarks > 0 ? (marks / exam.totalMarks) * 100 : 0),
                remarks: sub ? sub.remarks : "Absent",
                teacher: "Class Teacher" // Placeholder or fetch from Exam structure if needed
            };
        });

        const overallPercentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;

        return {
            testName: currentUnitTestName,
            date: latestExam.updatedAt,
            subjects: subjectResults,
            total: totalObtained,
            maxTotal: totalMax,
            percentage: overallPercentage,
            rank: 0, // Rank calculation is expensive; usually done separately or cached
            grade: calculateGrade(overallPercentage),
            studentId: student.studentId, // Essential for filtering parent side
            studentName: student.name
        };

    } catch (error) {
        console.error("Error in calculateStudentResults:", error);
        throw error;
    }
};

function calculateGrade(percentage) {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B+';
    if (percentage >= 60) return 'B';
    if (percentage >= 50) return 'C';
    if (percentage >= 40) return 'D';
    return 'F';
}
