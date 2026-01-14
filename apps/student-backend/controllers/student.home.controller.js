import Student from '../models/student.model.js';
import Assignment from '../models/assignment.model.js';
import AttendanceSnapshot from '../models/attendanceSnapshot.model.js';
import ResultSnapshot from '../models/result.model.js';
import Announcement from '../models/announcement.model.js';
import Attendance from '../models/attendance.model.js';
import Submission from '../models/submission.model.js';

const getAuthenticatedStudent = async (req) => {
    if (!req.user?.userId) return null;
    return await Student.findOne({ userId: req.user.userId });
};

/**
 * GET /api/student/home/welcome
 * Purpose: Welcome card (student name)
 */
export const getWelcomeData = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);

        if (!student) {
            return res.status(200).json({});
        }

        res.status(200).json({
            studentId: student.studentId,
            fullName: student.fullName,
            schoolType: student.schoolType || student.educationLevel?.toUpperCase()
        });
    } catch (error) {
        res.status(200).json({});
    }
};

/**
 * GET /api/student/home/summary
 * Purpose: Summary cards shown on Home page
 */
export const getHomeSummary = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) {
            return res.status(200).json({
                attendancePercentage: 0,
                assignmentsCompleted: 0,
                averageGrade: "N/A",
                pendingTasks: 0
            });
        }

        const [attendanceStats, assignmentsCompleted, totalAssignments, latestResult] = await Promise.all([
            Attendance.aggregate([
                { $match: { studentId: student._id } },
                {
                    $group: {
                        _id: null,
                        attended: { $sum: { $cond: [{ $eq: ["$status", "PRESENT"] }, 1, 0] } },
                        total: { $sum: 1 }
                    }
                }
            ]),
            Submission.countDocuments({ studentId: student._id, status: { $in: ["Submitted", "Approved", "Graded", "Reviewed"] } }),
            Assignment.countDocuments({ classId: student.classId }),
            ResultSnapshot.findOne({ studentId: student.studentId }).sort({ createdAt: -1 })
        ]);

        const stats = attendanceStats[0] || { attended: 0, total: 0 };
        const attendancePercentage = stats.total > 0 ? (stats.attended / stats.total) * 100 : 0;
        const pendingTasks = Math.max(0, totalAssignments - assignmentsCompleted);

        res.status(200).json({
            attendancePercentage: Math.round(attendancePercentage * 10) / 10,
            assignmentsCompleted: assignmentsCompleted || 0,
            averageGrade: latestResult?.percentage ? `${latestResult.percentage}%` : "N/A",
            pendingTasks: pendingTasks
        });
    } catch (error) {
        console.error("Get Home Summary Error:", error);
        res.status(200).json({
            attendancePercentage: 0,
            assignmentsCompleted: 0,
            averageGrade: "N/A",
            pendingTasks: 0
        });
    }
};

/**
 * GET /api/student/home/attendance-overview
 * Purpose: Monthly attendance calendar (Home page)
 */
export const getAttendanceOverview = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(200).json({});

        const studentId = student.studentId;
        const snapshot = await AttendanceSnapshot.findOne({ studentId }).sort({ year: -1, month: -1 });

        if (!snapshot) {
            return res.status(200).json({});
        }

        res.status(200).json({
            month: snapshot.month,
            year: snapshot.year,
            attendancePercentage: snapshot.attendancePercentage,
            days: snapshot.days.map(day => ({
                date: day.date,
                status: day.status
            }))
        });
    } catch (error) {
        res.status(200).json({});
    }
};

/**
 * GET /api/student/home/assignments
 * Purpose: Home page assignments list
 */
export const getTopAssignments = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(200).json([]);

        const studentId = student.studentId;
        const assignments = await Assignment.find({ studentId })
            .sort({ dueDate: 1 })
            .limit(5);

        res.status(200).json(assignments.map(a => ({
            assignmentId: a.assignmentId,
            subject: a.subject,
            title: a.title,
            dueDate: a.dueDate,
            status: a.status
        })));
    } catch (error) {
        res.status(200).json([]);
    }
};

/**
 * GET /api/student/home/announcements
 * Purpose: Latest announcements on Home page
 * Spec: { teacherAnnouncements: [], adminAnnouncements: [] }, limit 3 per section
 */
export const getLatestAnnouncements = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);

        if (!student) {
            console.warn(`Home Announcements: No student record found for session userId: ${req.user?.userId}`);
            return res.status(200).json({ teacherAnnouncements: [], adminAnnouncements: [] });
        }

        const studentSchoolType = student.schoolType || student.educationLevel?.toUpperCase();
        const studentClassId = student.classId;

        // 1. Admin Query
        const adminQuery = {
            $or: [
                { createdByRole: "ADMIN" },
                { "issuedBy.role": "ADMIN", createdByRole: { $exists: false } }
            ],
            recipients: { $in: ["ALL", "STUDENTS"] },
            $or: [
                { schoolType: null },
                { schoolType: { $in: [studentSchoolType, "ALL"] } },
                { classId: studentClassId }
            ]
        };

        // 2. Teacher Query
        const teacherQuery = {
            $or: [
                { createdByRole: "TEACHER" },
                { "issuedBy.role": "TEACHER", createdByRole: { $exists: false } }
            ],
            classId: studentClassId
        };

        // Fetch announcements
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
                issuedBy: {
                    role: source,
                    name: a.issuedBy?.name || (source === "ADMIN" ? "School Administration" : "Teacher")
                },
                type: a.type || "General",
                subjectName: a.subjectId?.name || null,
                isPinned: a.isPinned || false
            };
        };

        res.status(200).json({
            teacherAnnouncements: teacherAnnouncements.map(format),
            adminAnnouncements: adminAnnouncements.map(format)
        });
    } catch (error) {
        console.error("Get Home Latest Announcements Error:", error);
        res.status(200).json({ teacherAnnouncements: [], adminAnnouncements: [] });
    }
};


/**
 * GET /api/student/home/gradebook
 * Purpose: Grade Book widget on Home page
 */
export const getGradeBook = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(200).json({});

        const studentId = student.studentId;
        const snapshot = await ResultSnapshot.findOne({ studentId }).sort({ createdAt: -1 });

        if (!snapshot) {
            return res.status(200).json({});
        }

        res.status(200).json({
            testName: snapshot.testName,
            subjects: snapshot.subjects.map(s => ({
                subject: s.subjectName,
                marks: s.marks,
                maxMarks: s.maxMarks
            })),
            percentage: snapshot.percentage
        });
    } catch (error) {
        res.status(200).json({});
    }
};

/**
 * GET /api/student/home/performance
 * Purpose: Performance widget for Primary dashboard Home page (Donut Chart)
 */
export const getPerformance = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(200).json({ subjects: [] });

        const studentId = student.studentId;
        const snapshot = await ResultSnapshot.findOne({ studentId }).sort({ createdAt: -1 });

        if (!snapshot || !snapshot.subjects || snapshot.subjects.length === 0) {
            return res.status(200).json({ subjects: [] });
        }

        const subjectsData = snapshot.subjects.map(item => {
            const percentage = (item.marks / item.maxMarks) * 100;
            return {
                subject: item.subjectName,
                percentage: Math.round(percentage * 10) / 10
            };
        });

        res.status(200).json({
            subjects: subjectsData
        });
    } catch (error) {
        res.status(200).json({ subjects: [] });
    }
};
