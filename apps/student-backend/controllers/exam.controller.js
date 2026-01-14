import Exam from '../models/exam.model.js';
import ExamSubmission from '../models/examSubmission.model.js';
import Student from '../models/student.model.js';
import Teacher from '../models/teacher.model.js';
import Class from '../models/class.model.js';
import Subject from '../models/subject.model.js';
import mongoose from 'mongoose';

/**
 * ADMIN CONTROLLERS
 */

export const createExam = async (req, res) => {
    try {
        const { title, description, startTime, endTime, totalMarks, classId, subjectId, teacherId, questionPaperUrl, unitTestName, unitTestOrder } = req.body;

        if (!title || !startTime || !endTime || !totalMarks || !classId || !subjectId) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields: title, startTime, endTime, totalMarks, classId, subjectId are required."
            });
        }

        const newExam = await Exam.create({
            title,
            description,
            unitTestName: unitTestName || title, // Fallback to title if not provided but ideally should be separate
            unitTestOrder: unitTestOrder || 1,
            startTime,
            endTime,
            totalMarks,
            classId,
            subjectId,
            teacherId,
            questionPaperUrl
        });

        res.status(201).json({
            success: true,
            data: newExam
        });
    } catch (error) {
        console.error("Error in createExam:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getAllExams = async (req, res) => {
    try {
        const exams = await Exam.find()
            .populate('classId', 'name')
            .populate('subjectId', 'name')
            .populate('teacherId', 'name')
            .sort({ startTime: -1 });

        res.status(200).json({
            success: true,
            count: exams.length,
            data: exams
        });
    } catch (error) {
        console.error("Error in getAllExams:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updateExam = async (req, res) => {
    try {
        const { examId } = req.params;
        const updates = req.body;

        const updatedExam = await Exam.findByIdAndUpdate(examId, updates, { new: true });

        if (!updatedExam) {
            return res.status(404).json({ success: false, message: "Exam not found" });
        }

        res.status(200).json({
            success: true,
            message: "Exam updated successfully",
            data: updatedExam
        });
    } catch (error) {
        console.error("Error in updateExam:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const deleteExam = async (req, res) => {
    try {
        const { examId } = req.params;
        const exam = await Exam.findByIdAndDelete(examId);

        if (!exam) {
            return res.status(404).json({ success: false, message: "Exam not found" });
        }

        // Optional: Clean up submissions if needed
        await ExamSubmission.deleteMany({ examId });

        res.status(200).json({
            success: true,
            message: "Exam deleted successfully"
        });
    } catch (error) {
        console.error("Error in deleteExam:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const approveQuestionPaper = async (req, res) => {
    try {
        const { examId } = req.params;
        const { status } = req.body; // SCHEDULED or QUESTION_PENDING

        if (!['SCHEDULED', 'QUESTION_PENDING'].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status" });
        }

        const exam = await Exam.findByIdAndUpdate(examId, { status }, { new: true });
        if (!exam) {
            return res.status(404).json({ success: false, message: "Exam not found" });
        }

        res.status(200).json({
            success: true,
            message: `Exam status updated to ${status}`,
            data: exam
        });
    } catch (error) {
        console.error("Error in approveQuestionPaper:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * TEACHER CONTROLLERS
 */

export const getTeacherExams = async (req, res) => {
    try {
        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher record not found" });
        }

        const exams = await Exam.find({ teacherId: teacher._id })
            .populate('classId', 'name')
            .populate('subjectId', 'name')
            .sort({ startTime: -1 });

        res.status(200).json({
            success: true,
            data: exams
        });
    } catch (error) {
        console.error("Error in getTeacherExams:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const uploadQuestionPaper = async (req, res) => {
    try {
        const { examId } = req.params;
        const { questionPaperUrl } = req.body;

        const teacher = await Teacher.findOne({ userId: req.user.userId });
        const exam = await Exam.findOne({ _id: examId, teacherId: teacher._id });

        if (!exam) {
            return res.status(404).json({ success: false, message: "Exam not found or you are not assigned to it" });
        }

        exam.questionPaperUrl = questionPaperUrl;
        exam.status = 'QUESTION_UPLOADED';
        await exam.save();

        res.status(200).json({
            success: true,
            message: "Question paper uploaded successfully",
            data: exam
        });
    } catch (error) {
        console.error("Error in uploadQuestionPaper:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getExamSubmissions = async (req, res) => {
    try {
        const { examId } = req.params;
        const submissions = await ExamSubmission.find({ examId })
            .populate('studentId', 'name studentId')
            .sort({ submissionDate: -1 });

        res.status(200).json({
            success: true,
            data: submissions
        });
    } catch (error) {
        console.error("Error in getExamSubmissions:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const evaluateSubmission = async (req, res) => {
    try {
        const { submissionId } = req.params;
        const { marksObtained, remarks } = req.body;

        const submission = await ExamSubmission.findById(submissionId);
        if (!submission) {
            return res.status(404).json({ success: false, message: "Submission not found" });
        }

        if (submission.isFinalized) {
            return res.status(400).json({ success: false, message: "Cannot edit finalized submission" });
        }

        submission.marksObtained = marksObtained;
        submission.remarks = remarks;
        submission.status = 'Evaluated';
        await submission.save();

        res.status(200).json({
            success: true,
            message: "Submission evaluated successfully",
            data: submission
        });
    } catch (error) {
        console.error("Error in evaluateSubmission:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const finalizeExamResults = async (req, res) => {
    try {
        const { examId } = req.params;

        await ExamSubmission.updateMany(
            { examId },
            { $set: { isFinalized: true } }
        );

        await Exam.findByIdAndUpdate(examId, { status: 'Results Published' });

        res.status(200).json({
            success: true,
            message: "Exam results finalized and published"
        });
    } catch (error) {
        console.error("Error in finalizeExamResults:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * STUDENT CONTROLLERS
 */

export const getStudentExams = async (req, res) => {
    try {
        const userId = req.user.userId;
        const student = await Student.findOne({ userId });
        if (!student) {
            return res.status(404).json({ success: false, message: "Student record not found" });
        }

        const exams = await Exam.find({
            classId: student.classId,
            status: { $in: ['SCHEDULED', 'Results Published'] }
        })
            .populate('subjectId', 'name')
            .populate('teacherId', 'name')
            .sort({ startTime: 1 });

        // Merge with submission status
        const examsWithStatus = await Promise.all(exams.map(async (exam) => {
            const submission = await ExamSubmission.findOne({ examId: exam._id, studentId: student._id });

            const currentTime = new Date();
            const downloadDeadline = new Date(new Date(exam.startTime).getTime() + 30 * 60 * 1000);

            let canDownload = currentTime >= exam.startTime && currentTime <= downloadDeadline;
            let canUpload = currentTime >= exam.startTime && currentTime <= exam.endTime && !submission;

            return {
                ...exam.toObject(),
                submissionStatus: submission ? (submission.isFinalized ? 'Result Published' : 'Submitted') : (currentTime > exam.endTime ? 'Absent' : 'Pending'),
                submission: submission || null,
                canDownload,
                canUpload,
                downloadDeadline
            };
        }));

        res.status(200).json({
            success: true,
            data: examsWithStatus
        });
    } catch (error) {
        console.error("Error in getStudentExams:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const submitExamAnswer = async (req, res) => {
    try {
        const userId = req.user.userId;
        const student = await Student.findOne({ userId });
        if (!student) {
            return res.status(404).json({ success: false, message: "Student record not found" });
        }

        const { examId, answerSheetUrl } = req.body;

        const exam = await Exam.findById(examId);
        if (!exam) {
            return res.status(404).json({ success: false, message: "Exam not found" });
        }

        const currentTime = new Date();
        if (currentTime > exam.endTime) {
            return res.status(400).json({ success: false, message: "Exam time has ended. Submission not allowed." });
        }

        const existingSubmission = await ExamSubmission.findOne({ examId, studentId: student._id });
        if (existingSubmission) {
            return res.status(400).json({ success: false, message: "One submission already exists" });
        }

        const submission = await ExamSubmission.create({
            examId,
            studentId: student._id,
            answerSheetUrl,
            submissionDate: currentTime,
            status: 'Submitted'
        });

        res.status(201).json({
            success: true,
            message: "Answer sheet uploaded successfully",
            data: submission
        });
    } catch (error) {
        console.error("Error in submitExamAnswer:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getExamResult = async (req, res) => {
    try {
        const userId = req.user.userId;
        const student = await Student.findOne({ userId });
        const { examId } = req.params;

        const submission = await ExamSubmission.findOne({ examId, studentId: student._id })
            .populate('examId');

        if (!submission || !submission.isFinalized) {
            return res.status(404).json({ success: false, message: "Result not available or not finalized" });
        }

        const percentage = (submission.marksObtained / submission.examId.totalMarks) * 100;
        const status = percentage >= 40 ? 'PASS' : 'FAIL'; // Example logic

        res.status(200).json({
            success: true,
            data: {
                title: submission.examId.title,
                totalMarks: submission.examId.totalMarks,
                marksObtained: submission.marksObtained,
                percentage,
                status,
                remarks: submission.remarks
            }
        });
    } catch (error) {
        console.error("Error in getExamResult:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getLatestStudentResult = async (req, res) => {
    try {
        const userId = req.user.userId;
        const student = await Student.findOne({ userId });
        if (!student) {
            return res.status(404).json({ success: false, message: "Student record not found" });
        }

        // 1. Find the most recently published exam to establish the "latest unit test"
        const latestExam = await Exam.findOne({
            classId: student.classId,
            status: 'Results Published'
        }).sort({ unitTestOrder: -1, endTime: -1 });

        if (!latestExam) {
            return res.status(200).json({ success: true, data: null, message: "No published results found" });
        }

        // Identify the Unit Test Name (fallback to title if undefined)
        const currentUnitTestName = latestExam.unitTestName || latestExam.title;

        // 2. Find ALL exams in this Unit Test for this class
        const relatedExams = await Exam.find({
            classId: student.classId,
            status: 'Results Published',
            // Match either by unitTestName OR title (for backward compat)
            $or: [
                { unitTestName: currentUnitTestName },
                { title: currentUnitTestName } // Fallback for old data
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
            const status = !sub ? 'Absent' : (marks / exam.totalMarks >= 0.4 ? 'PASS' : 'FAIL');

            totalObtained += marks;
            totalMax += exam.totalMarks;

            return {
                _id: exam._id,
                subject: exam.subjectId ? exam.subjectId.name : exam.title,
                marksObtained: marks,
                totalMarks: exam.totalMarks,
                percentage: exam.totalMarks > 0 ? (marks / exam.totalMarks) * 100 : 0,
                status,
                grade: calculateGrade(exam.totalMarks > 0 ? (marks / exam.totalMarks) * 100 : 0),
                remarks: sub ? sub.remarks : "Absent"
            };
        });

        const overallPercentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;

        res.status(200).json({
            success: true,
            data: {
                unitTestName: currentUnitTestName,
                publishedAt: latestExam.updatedAt,
                subjects: subjectResults,
                overall: {
                    totalObtained,
                    totalMax,
                    percentage: overallPercentage,
                    grade: calculateGrade(overallPercentage),
                    result: overallPercentage >= 40 ? 'PASS' : 'FAIL'
                }
            }
        });

    } catch (error) {
        console.error("Error in getLatestStudentResult:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getStudentLegacyResults = async (req, res) => {
    try {
        const userId = req.user.userId;
        const student = await Student.findOne({ userId });

        // Find all published exams
        const exams = await Exam.find({
            classId: student.classId,
            status: 'Results Published'
        }).sort({ endTime: -1 });

        // Get unique Unit Test Names
        const uniqueUnitTests = [...new Set(exams.map(e => e.unitTestName || e.title))];

        // For each Unit Test, get a summary
        const resultsList = [];

        for (const unitTestName of uniqueUnitTests) {
            const groupExams = exams.filter(e => (e.unitTestName || e.title) === unitTestName);
            const examIds = groupExams.map(e => e._id);
            const submissions = await ExamSubmission.find({
                examId: { $in: examIds },
                studentId: student._id
            });

            let obtain = 0;
            let max = 0;

            groupExams.forEach(e => {
                const s = submissions.find(sub => sub.examId.toString() === e._id.toString());
                obtain += s ? s.marksObtained : 0;
                max += e.totalMarks;
            });

            if (max > 0) {
                resultsList.push({
                    unitTestName: unitTestName,
                    date: groupExams[0].startTime,
                    percentage: (obtain / max) * 100,
                    grade: calculateGrade((obtain / max) * 100),
                    status: ((obtain / max) * 100) >= 40 ? 'PASS' : 'FAIL'
                });
            }
        }

        res.status(200).json({
            success: true,
            data: resultsList
        });
    } catch (error) {
        console.error("Error in getStudentLegacyResults:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Admin Controller
export const getAdminResults = async (req, res) => {
    try {
        const { classId, examTitle } = req.query;

        let query = { status: 'Results Published' };
        if (classId) query.classId = classId;
        if (examTitle) query.title = { $regex: examTitle, $options: 'i' };

        const exams = await Exam.find(query).populate('classId', 'name').populate('subjectId', 'name').sort({ createdAt: -1 });

        // This can be heavy, usually admin wants list of Exams (Titles) or list of Student Rank sheets.
        // For now, listing published exams is enough.

        res.status(200).json({
            success: true,
            data: exams
        });
    } catch (error) {
        console.error("Error in getAdminResults:", error);
        res.status(500).json({ success: false, message: error.message });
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
