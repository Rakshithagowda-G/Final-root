import AttendanceSnapshot from '../models/attendanceSnapshot.model.js';
import Attendance from '../models/attendance.model.js';
import Student from '../models/student.model.js';
import Course from '../models/course.model.js';
import Assignment from '../models/assignment.model.js';

const getStudentId = (req) => req.user?.studentId || req.query.studentId;

const monthOrder = {
    'January': 1, 'February': 2, 'March': 3, 'April': 4, 'May': 5, 'June': 6,
    'July': 7, 'August': 8, 'September': 9, 'October': 10, 'November': 11, 'December': 12
};

const resolveAttendanceSnapshot = async (studentId) => {
    if (!studentId) return null;

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonthName = now.toLocaleString('default', { month: 'long' });

    // Step 1: Try current month/year
    let snapshot = await AttendanceSnapshot.findOne({
        studentId,
        year: currentYear,
        month: currentMonthName
    }).lean();

    if (snapshot) {
        console.log("[ATTENDANCE] Using snapshot:", snapshot.month, snapshot.year);
        return snapshot;
    }

    // Step 2: MANDATORY FALLBACK to latest available
    // We fetch all for the student and sort in memory to be 100% sure about the order
    // especially if monthIndex is missing in older docs.
    const allSnapshots = await AttendanceSnapshot.find({ studentId }).lean();
    if (!allSnapshots || allSnapshots.length === 0) return null;

    snapshot = allSnapshots.sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        const m1 = a.monthIndex || monthOrder[a.month] || 0;
        const m2 = b.monthIndex || monthOrder[b.month] || 0;
        if (m1 !== m2) return m2 - m1;
        return (new Date(b.createdAt || 0)) - (new Date(a.createdAt || 0));
    })[0];

    if (snapshot) {
        console.log("[ATTENDANCE] Using snapshot:", snapshot.month, snapshot.year);
    }
    return snapshot;
};

export const getHeaderStats = async (req, res) => {
    try {
        const student = await Student.findOne({ userId: req.user.userId });
        if (!student) {
            return res.status(200).json({
                totalClasses: 0,
                attended: 0,
                absent: 0,
                leaves: 0,
                attendancePercentage: 0
            });
        }

        const stats = await Attendance.aggregate([
            { $match: { studentId: student._id } },
            {
                $group: {
                    _id: null,
                    attended: { $sum: { $cond: [{ $eq: ["$status", "PRESENT"] }, 1, 0] } },
                    absent: { $sum: { $cond: [{ $eq: ["$status", "ABSENT"] }, 1, 0] } },
                    total: { $sum: 1 }
                }
            }
        ]);

        const result = stats[0] || { attended: 0, absent: 0, total: 0 };
        const percentage = result.total > 0 ? (result.attended / result.total) * 100 : 0;

        res.status(200).json({
            totalClasses: result.total,
            attended: result.attended,
            absent: result.absent,
            leaves: 0,
            attendancePercentage: Math.round(percentage * 10) / 10
        });
    } catch (error) {
        console.error('Error in getHeaderStats:', error);
        res.status(200).json({
            totalClasses: 0,
            attended: 0,
            absent: 0,
            leaves: 0,
            attendancePercentage: 0
        });
    }
};

export const getMonthlyRate = async (req, res) => {
    try {
        const studentId = getStudentId(req);
        const snapshot = await resolveAttendanceSnapshot(studentId);

        if (!snapshot) {
            return res.status(200).json({ year: new Date().getFullYear(), monthlyRates: [] });
        }

        const targetYear = snapshot.year;
        const yearSnapshots = await AttendanceSnapshot.find({ studentId, year: targetYear }).lean();

        const monthlyRates = yearSnapshots
            .sort((a, b) => (monthOrder[a.month] || 0) - (monthOrder[b.month] || 0))
            .map(s => ({
                month: s.month,
                percentage: s.attendancePercentage || 0
            }));

        res.status(200).json({
            year: targetYear,
            monthlyRates
        });
    } catch (error) {
        console.error('Error in getMonthlyRate:', error);
        res.status(200).json({ year: new Date().getFullYear(), monthlyRates: [] });
    }
};

export const getAttendanceSummary = async (req, res) => {
    try {
        const student = await Student.findOne({ userId: req.user.userId });
        if (!student) {
            return res.status(200).json({ totalClasses: 0, attended: 0, absent: 0, leaves: 0, attendancePercentage: 0 });
        }

        const stats = await Attendance.aggregate([
            { $match: { studentId: student._id } },
            {
                $group: {
                    _id: null,
                    attended: { $sum: { $cond: [{ $eq: ["$status", "PRESENT"] }, 1, 0] } },
                    absent: { $sum: { $cond: [{ $eq: ["$status", "ABSENT"] }, 1, 0] } },
                    total: { $sum: 1 }
                }
            }
        ]);

        const result = stats[0] || { attended: 0, absent: 0, total: 0 };
        const percentage = result.total > 0 ? (result.attended / result.total) * 100 : 0;

        res.status(200).json({
            totalClasses: result.total,
            attended: result.attended,
            absent: result.absent,
            leaves: 0,
            attendancePercentage: Math.round(percentage * 10) / 10
        });
    } catch (error) {
        console.error('Error in getAttendanceSummary:', error);
        res.status(200).json({ totalClasses: 0, attended: 0, absent: 0, leaves: 0, attendancePercentage: 0 });
    }
};

export const getSubjectWiseAttendance = async (req, res) => {
    try {
        const studentId = getStudentId(req);
        const snapshot = await resolveAttendanceSnapshot(studentId);

        if (!snapshot) return res.status(200).json([]);

        let result = [];

        if (snapshot.subjectWiseAttendance && Object.keys(snapshot.subjectWiseAttendance).length > 0) {
            result = Object.entries(snapshot.subjectWiseAttendance).map(([subject, data]) => {
                const percentage = data.attendancePercentage || 0;
                let status = "Poor";
                if (percentage >= 85) status = "Good";
                else if (percentage >= 70) status = "Average";

                return {
                    subject,
                    totalClasses: (data.present || 0) + (data.absent || 0),
                    present: data.present || 0,
                    absent: data.absent || 0,
                    attendancePercentage: percentage,
                    status
                };
            });
        } else {
            const student = await Student.findOne({ studentId }).lean();
            const educationLevel = student?.educationLevel?.toLowerCase() || "middle";
            const courses = await Course.find({ educationLevel }).lean();

            const uniqueSubjects = courses.length > 0
                ? [...new Set(courses.map(c => c.subject))]
                : ["General Studies"];

            const percentage = snapshot.attendancePercentage || 0;
            let status = "Poor";
            if (percentage >= 85) status = "Good";
            else if (percentage >= 70) status = "Average";

            result = uniqueSubjects.map(subject => ({
                subject,
                totalClasses: (snapshot.presentCount || 0) + (snapshot.absentCount || 0),
                present: snapshot.presentCount || 0,
                absent: snapshot.absentCount || 0,
                attendancePercentage: percentage,
                status
            }));
        }

        res.status(200).json(result);
    } catch (error) {
        console.error('Error in getSubjectWiseAttendance:', error);
        res.status(200).json([]);
    }
};

/**
 * Phase 2A - Monthly Attendance
 * GET /api/student/attendance/monthly
 */
export const getMonthlyAttendance = async (req, res) => {
    try {
        const student = await Student.findOne({ userId: req.user.userId });
        if (!student) return res.status(404).json({ success: false, message: "Student not found" });

        const aggregation = await Assignment.aggregate([
            { $match: { classId: student.classId, status: "Active" } },
            {
                $lookup: {
                    from: "attendances",
                    let: { asgId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$assignmentId", "$$asgId"] },
                                        { $eq: ["$studentId", student._id] }
                                    ]
                                }
                            }
                        }
                    ],
                    as: "attendanceRecord"
                }
            },
            { $unwind: { path: "$attendanceRecord", preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" }
                    },
                    totalClasses: { $sum: 1 },
                    present: {
                        $sum: {
                            $cond: [{ $eq: ["$attendanceRecord.status", "PRESENT"] }, 1, 0]
                        }
                    }
                }
            },
            {
                $project: {
                    year: "$_id.year",
                    monthNumber: "$_id.month",
                    totalClasses: 1,
                    present: 1,
                    absent: { $subtract: ["$totalClasses", "$present"] }
                }
            },
            { $sort: { year: -1, monthNumber: -1 } }
        ]);

        const months = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

        const formatted = aggregation.map(item => ({
            month: months[item.monthNumber],
            totalClasses: item.totalClasses,
            present: item.present,
            absent: item.absent,
            attendancePercentage: item.totalClasses > 0 ? Math.round((item.present / item.totalClasses) * 100) : 0
        }));

        res.status(200).json({
            year: aggregation[0]?.year || new Date().getFullYear(),
            monthly: formatted
        });
    } catch (error) {
        console.error("Monthly Attendance Error:", error);
        res.status(500).json({ success: false, message: "Error fetching monthly attendance" });
    }
};

/**
 * Phase 2B - Subject-wise Attendance
 * GET /api/student/attendance/subjects
 */
export const getSubjectAttendance = async (req, res) => {
    try {
        const student = await Student.findOne({ userId: req.user.userId });
        if (!student) return res.status(404).json({ success: false, message: "Student not found" });

        const aggregation = await Assignment.aggregate([
            { $match: { classId: student.classId, status: "Active" } },
            {
                $lookup: {
                    from: "subjects",
                    localField: "subjectId",
                    foreignField: "_id",
                    as: "subjectDetails"
                }
            },
            { $unwind: "$subjectDetails" },
            {
                $lookup: {
                    from: "attendances",
                    let: { asgId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$assignmentId", "$$asgId"] },
                                        { $eq: ["$studentId", student._id] }
                                    ]
                                }
                            }
                        }
                    ],
                    as: "attendanceRecord"
                }
            },
            { $unwind: { path: "$attendanceRecord", preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: "$subjectId",
                    subjectName: { $first: "$subjectDetails.name" },
                    totalClasses: { $sum: 1 },
                    present: {
                        $sum: {
                            $cond: [{ $eq: ["$attendanceRecord.status", "PRESENT"] }, 1, 0]
                        }
                    }
                }
            },
            {
                $project: {
                    subjectId: "$_id",
                    subjectName: 1,
                    totalClasses: 1,
                    present: 1,
                    absent: { $subtract: ["$totalClasses", "$present"] },
                    attendancePercentage: {
                        $cond: [
                            { $gt: ["$totalClasses", 0] },
                            { $round: [{ $multiply: [{ $divide: ["$present", "$totalClasses"] }, 100] }] },
                            0
                        ]
                    }
                }
            },
            { $sort: { subjectName: 1 } }
        ]);

        res.status(200).json(aggregation);
    } catch (error) {
        console.error("Subject Attendance Error:", error);
        res.status(500).json({ success: false, message: "Error fetching subject attendance" });
    }
};
