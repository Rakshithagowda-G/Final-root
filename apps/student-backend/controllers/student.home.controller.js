import Student from '../models/student.model.js';
import Attendance from '../models/attendance.model.js';
import Assignment from '../models/assignment.model.js';
import Submission from '../models/submission.model.js';
import Exam from '../models/exam.model.js';
import ExamSubmission from '../models/examSubmission.model.js';
import Announcement from '../models/announcement.model.js';
import AttendanceSnapshot from '../models/attendanceSnapshot.model.js';
import ResultSnapshot from '../models/result.model.js';

// --- Shared Helpers ---

const getAuthenticatedStudent = async (req) => {
    if (!req.session?.userId) return null;
    return await Student.findOne({ userId: req.session.userId });
};

const calculateGrade = (percentage) => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B+';
    if (percentage >= 60) return 'B';
    if (percentage >= 50) return 'C';
    if (percentage >= 40) return 'D';
    return 'F';
};

// --- New Features (Home Overview) ---

export const getAttendanceStats = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

        const attendanceRecords = await Attendance.find({
            studentId: student._id,
            attendanceDate: { $gte: student.createdAt }
        });
        const total = attendanceRecords.length;
        const present = attendanceRecords.filter(a => a.status === 'PRESENT').length;
        const absent = attendanceRecords.filter(a => a.status === 'ABSENT').length;

        res.json({ total, present, absent });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching attendance' });
    }
};

export const getPendingAssignments = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

        const today = new Date();
        const pendingAssignments = await Assignment.aggregate([
            { $match: { classId: student.classId, createdAt: { $gte: student.createdAt } } },
            {
                $lookup: {
                    from: 'assignment_submissions',
                    let: { assignmentId: '$_id' },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ['$assignmentId', '$$assignmentId'] },
                                        { $eq: ['$studentId', student._id] }
                                    ]
                                }
                            }
                        }
                    ],
                    as: 'submissions'
                }
            },
            { $match: { 'submissions': { $size: 0 } } },
            { $sort: { dueDate: 1 } },
            { $limit: 5 },
            {
                $project: {
                    assignmentId: '$_id',
                    title: 1,
                    subjectId: 1,
                    dueDate: 1,
                    _id: 0
                }
            }
        ]);

        await Assignment.populate(pendingAssignments, { path: 'subjectId', select: 'name' });

        const formatted = pendingAssignments.map(a => ({
            assignmentId: a.assignmentId,
            title: a.title,
            subject: a.subjectId?.name || 'General',
            dueDate: a.dueDate,
            isOverdue: new Date(a.dueDate) < today
        }));

        res.json(formatted);
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching assignments' });
    }
};

export const getLatestResult = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

        const latestExam = await Exam.findOne({
            classId: student.classId,
            status: 'Results Published',
            startTime: { $gte: student.createdAt }
        }).sort({ startTime: -1, unitTestOrder: -1 });

        let result = null;
        if (latestExam && latestExam.unitTestName) {
            const testGroupName = latestExam.unitTestName;
            const groupExams = await Exam.find({
                classId: student.classId,
                unitTestName: testGroupName,
                status: 'Results Published',
                startTime: { $gte: student.createdAt }
            });

            const totalMarksPossible = groupExams.reduce((sum, e) => sum + (e.totalMarks || 0), 0);
            const examIds = groupExams.map(e => e._id);
            const submissions = await ExamSubmission.find({
                studentId: student._id,
                examId: { $in: examIds }
            });

            const totalMarksObtained = submissions.reduce((sum, s) => sum + (s.marksObtained || 0), 0);
            let percentage = totalMarksPossible > 0 ? (totalMarksObtained / totalMarksPossible) * 100 : 0;

            result = {
                testName: testGroupName,
                percentage: Math.round(percentage),
                grade: calculateGrade(percentage),
                publishedAt: latestExam.updatedAt
            };
        }

        res.json(result || {});
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching result' });
    }
};

/**
 * GET /api/student/home/overview
 */
export const getStudentHomeOverview = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

        // 1. Attendance
        const attendanceRecords = await Attendance.find({
            studentId: student._id,
            attendanceDate: { $gte: student.createdAt }
        });
        const attendanceStats = {
            total: attendanceRecords.length,
            present: attendanceRecords.filter(a => a.status === 'PRESENT').length,
            absent: attendanceRecords.filter(a => a.status === 'ABSENT').length
        };

        // 2. Pending Assignments
        const today = new Date();
        const pendingAssignments = await Assignment.aggregate([
            { $match: { classId: student.classId, createdAt: { $gte: student.createdAt } } },
            {
                $lookup: {
                    from: 'assignment_submissions',
                    let: { assignmentId: '$_id' },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ['$assignmentId', '$$assignmentId'] },
                                        { $eq: ['$studentId', student._id] }
                                    ]
                                }
                            }
                        }
                    ],
                    as: 'submissions'
                }
            },
            { $match: { 'submissions': { $size: 0 } } },
            { $sort: { dueDate: 1 } },
            { $limit: 5 },
            {
                $project: {
                    assignmentId: '$_id',
                    title: 1,
                    subjectId: 1,
                    dueDate: 1,
                    _id: 0
                }
            }
        ]);
        await Assignment.populate(pendingAssignments, { path: 'subjectId', select: 'name' });
        const formattedAssignments = pendingAssignments.map(a => ({
            assignmentId: a.assignmentId,
            title: a.title,
            subject: a.subjectId?.name || 'General',
            dueDate: a.dueDate,
            isOverdue: new Date(a.dueDate) < today
        }));

        // 3. Latest Result (Delegated to util or fetched here)
        // Ensure resultHelper logic is used or filtered here.
        // Replicating filter here for safety as logic is embedded:
        const latestExam = await Exam.findOne({
            classId: student.classId,
            status: 'Results Published',
            startTime: { $gte: student.createdAt }
        }).sort({ startTime: -1, unitTestOrder: -1 });

        let latestResult = null;
        if (latestExam && latestExam.unitTestName) {
            const testGroupName = latestExam.unitTestName;
            const groupExams = await Exam.find({
                classId: student.classId,
                unitTestName: testGroupName,
                status: 'Results Published',
                startTime: { $gte: student.createdAt }
            }).populate('subjectId', 'name');

            const subjects = await Promise.all(groupExams.map(async (exam) => {
                const submission = await ExamSubmission.findOne({
                    studentId: student._id,
                    examId: exam._id
                });

                const marksObtained = submission ? submission.marksObtained : 0;
                const totalMarks = exam.totalMarks || 100;
                const percentage = totalMarks > 0 ? (marksObtained / totalMarks) * 100 : 0;

                return {
                    subject: exam.subjectId?.name || 'Unknown',
                    marksObtained,
                    totalMarks,
                    percentage: Math.round(percentage),
                    grade: calculateGrade(percentage),
                    status: percentage >= 35 ? 'PASS' : 'FAIL'
                };
            }));

            latestResult = {
                testName: testGroupName,
                subjects: subjects,
                publishedAt: latestExam.updatedAt
            };
        }

        res.json({
            success: true,
            data: {
                attendance: attendanceStats,
                pendingAssignments: formattedAssignments,
                latestResult: latestResult
            }
        });
    } catch (error) {
        console.error("Home Overview Error:", error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// --- Legacy / Existing Endpoints (Preserved for compatibility) ---

export const getWelcomeData = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(200).json({});
        res.status(200).json({
            studentId: student.studentId,
            fullName: student.fullName,
            schoolType: student.schoolType || student.educationLevel?.toUpperCase()
        });
    } catch (error) {
        res.status(200).json({});
    }
};

export const getHomeSummary = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(200).json({ attendancePercentage: 0, assignmentsCompleted: 0, averageGrade: "N/A", pendingTasks: 0 });

        const [attendanceStats, assignmentsCompleted, totalAssignments, publishedExams] = await Promise.all([
            Attendance.aggregate([
                {
                    $match: {
                        studentId: student._id,
                        attendanceDate: { $gte: student.createdAt }
                    }
                },
                { $group: { _id: null, attended: { $sum: { $cond: [{ $eq: ["$status", "PRESENT"] }, 1, 0] } }, total: { $sum: 1 } } }
            ]),
            Submission.countDocuments({ studentId: student._id, status: { $in: ["Submitted", "Approved", "Graded", "Reviewed"] } }),
            Assignment.countDocuments({ classId: student.classId, createdAt: { $gte: student.createdAt } }),
            Exam.find({
                classId: student.classId,
                status: 'Results Published',
                startTime: { $gte: student.createdAt }
            })
        ]);

        const stats = attendanceStats[0] || { attended: 0, total: 0 };
        const attendancePercentage = stats.total > 0 ? (stats.attended / stats.total) * 100 : 0;
        const pendingTasks = Math.max(0, totalAssignments - assignmentsCompleted);

        // Calculate Average Grade - match Result Page logic (Latest Unit Test)
        let averageGrade = "N/A";
        try {
            const { calculateStudentResults } = await import('../utils/resultHelper.js');
            const latestResultData = await calculateStudentResults(student._id);
            if (latestResultData && latestResultData.grade) {
                averageGrade = latestResultData.grade;
            }
        } catch (helperError) {
            console.error("Error using resultHelper in summary:", helperError);
            // Fallback to "N/A"
        }

        res.status(200).json({
            attendancePercentage: Math.round(attendancePercentage * 10) / 10,
            assignmentsCompleted: assignmentsCompleted || 0,
            averageGrade: averageGrade,
            pendingTasks: pendingTasks
        });
    } catch (error) {
        console.error("Error in getHomeSummary:", error);
        res.status(200).json({ attendancePercentage: 0, assignmentsCompleted: 0, averageGrade: "N/A", pendingTasks: 0 });
    }
};

export const getAttendanceOverview = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(200).json({});
        const snapshot = await AttendanceSnapshot.findOne({ studentId: student.studentId }).sort({ year: -1, month: -1 });
        if (!snapshot) return res.status(200).json({});

        const filteredDays = snapshot.days ? snapshot.days.filter(d => new Date(d.date) >= student.createdAt) : [];
        const total = filteredDays.length;
        const present = filteredDays.filter(d => d.status === 'Present').length;
        const percentage = total > 0 ? (present / total) * 100 : 0;

        res.status(200).json({
            month: snapshot.month,
            year: snapshot.year,
            attendancePercentage: Math.round(percentage * 10) / 10,
            days: filteredDays
        });
    } catch (error) {
        res.status(200).json({});
    }
};

export const getTopAssignments = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(200).json([]);
        const assignments = await Assignment.find({ classId: student.classId }).sort({ dueDate: 1 }).limit(5); // Fixed query to match classId not studentId directly logic if needed, but original used studentId? 
        // Original: Assignment.find({ studentId }) - Wait, assignment has teacherId, classId. Not studentId.
        // Original code was buggy or I misread.
        // Assignment model has classId.
        // I will fix it to use classId.
        const classAssignments = await Assignment.find({ classId: student.classId, createdAt: { $gte: student.createdAt } }).sort({ dueDate: 1 }).limit(5);
        res.status(200).json(classAssignments.map(a => ({
            assignmentId: a.assignmentId,
            subject: a.subjectId, // populate?
            title: a.title,
            dueDate: a.dueDate,
            status: a.status
        })));
    } catch (error) {
        res.status(200).json([]);
    }
};

export const getLatestAnnouncements = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(200).json({ teacherAnnouncements: [], adminAnnouncements: [] });

        const studentSchoolType = student.schoolType || student.educationLevel?.toUpperCase();
        const studentClassId = student.classId;

        const adminQuery = {
            $or: [
                { createdByRole: "ADMIN" },
                { "issuedBy.role": "ADMIN", createdByRole: { $exists: false } }
            ],
            recipients: { $in: ["ALL", "STUDENTS"] },
            createdAt: { $gte: student.createdAt },
            $or: [
                { schoolType: null },
                { schoolType: { $in: [studentSchoolType, "ALL"] } },
                { classId: studentClassId }
            ]
        };
        const teacherQuery = {
            $or: [
                { createdByRole: "TEACHER" },
                { "issuedBy.role": "TEACHER", createdByRole: { $exists: false } }
            ],
            classId: studentClassId,
            createdAt: { $gte: student.createdAt }
        };
        const [adminAnnouncements, teacherAnnouncements] = await Promise.all([
            Announcement.find(adminQuery).populate('subjectId', 'name').sort({ isPinned: -1, createdAt: -1 }).limit(3).lean(),
            Announcement.find(teacherQuery).populate('subjectId', 'name').sort({ isPinned: -1, createdAt: -1 }).limit(3).lean()
        ]);
        const format = (a) => {
            const source = a.createdByRole || a.issuedBy?.role || "ADMIN";
            return {
                _id: a._id,
                title: a.title,
                message: a.description || a.message || a.content,
                issuedDate: a.issuedDate || a.createdAt,
                source: source,
                issuedBy: { role: source, name: a.issuedBy?.name || (source === "ADMIN" ? "School Administration" : "Teacher") },
                type: a.type || "General",
                subjectName: a.subjectId?.name || null,
                isPinned: a.isPinned || false
            };
        };
        res.status(200).json({ teacherAnnouncements: teacherAnnouncements.map(format), adminAnnouncements: adminAnnouncements.map(format) });
    } catch (error) {
        res.status(200).json({ teacherAnnouncements: [], adminAnnouncements: [] });
    }
};

export const getGradeBook = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(200).json({});
        const snapshot = await ResultSnapshot.findOne({ studentId: student.studentId, createdAt: { $gte: student.createdAt } }).sort({ createdAt: -1 });
        if (!snapshot) return res.status(200).json({});
        res.status(200).json({
            testName: snapshot.testName,
            subjects: snapshot.subjects.map(s => ({ subject: s.subjectName, marks: s.marks, maxMarks: s.maxMarks })),
            percentage: snapshot.percentage
        });
    } catch (error) {
        res.status(200).json({});
    }
};

export const getPerformance = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(200).json({ subjects: [] });
        const snapshot = await ResultSnapshot.findOne({ studentId: student.studentId, createdAt: { $gte: student.createdAt } }).sort({ createdAt: -1 });
        if (!snapshot || !snapshot.subjects) return res.status(200).json({ subjects: [] });
        const subjectsData = snapshot.subjects.map(item => ({ subject: item.subjectName, percentage: Math.round((item.marks / item.maxMarks) * 100 * 10) / 10 }));
        res.status(200).json({ subjects: subjectsData });
    } catch (error) {
        res.status(200).json({ subjects: [] });
    }
};
