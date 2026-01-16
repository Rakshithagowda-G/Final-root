
import AttendanceSnapshot from '../models/attendanceSnapshot.model.js';
import Attendance from '../models/attendance.model.js';
import Student from '../models/student.model.js';
import Course from '../models/course.model.js';
import Assignment from '../models/assignment.model.js';
import mongoose from 'mongoose';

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

    if (snapshot) return snapshot;

    // Step 2: MANDATORY FALLBACK to latest available
    const allSnapshots = await AttendanceSnapshot.find({ studentId }).lean();
    if (!allSnapshots || allSnapshots.length === 0) return null;

    snapshot = allSnapshots.sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        const m1 = a.monthIndex || monthOrder[a.month] || 0;
        const m2 = b.monthIndex || monthOrder[b.month] || 0;
        if (m1 !== m2) return m2 - m1;
        return (new Date(b.createdAt || 0)) - (new Date(a.createdAt || 0));
    })[0];

    return snapshot;
};

export const getAttendanceSummary = async (studentId) => {
    const student = await Student.findById(studentId);
    if (!student) return { totalClasses: 0, attended: 0, absent: 0, leaves: 0, attendancePercentage: null };

    const stats = await Attendance.aggregate([
        {
            $match: {
                studentId: new mongoose.Types.ObjectId(studentId)
            }
        },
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
    const percentage = result.total > 0 ? (result.attended / result.total) * 100 : null;

    return {
        totalClasses: result.total,
        attended: result.attended,
        absent: result.absent,
        leaves: 0,
        attendancePercentage: percentage !== null ? Math.round(percentage * 10) / 10 : null
    };
};

export const getMonthlyAttendance = async (studentId) => {
    const student = await Student.findById(studentId);
    if (!student) throw new Error("Student not found");

    const aggregation = await Assignment.aggregate([
        {
            $match: {
                classId: student.classId,
                status: "Active"
            }
        },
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
        percentage: item.totalClasses > 0 ? Math.round((item.present / item.totalClasses) * 100) : 0,
        // Include full details if needed
        totalClasses: item.totalClasses,
        present: item.present,
        absent: item.absent
    }));

    return {
        year: aggregation[0]?.year || new Date().getFullYear(),
        monthlyRates: formatted // Renamed to match frontend expectation in Student Dashboard
    };
};

export const getSubjectWiseAttendance = async (studentId) => {
    // Phase 1: Snapshot check
    const snapshot = await resolveAttendanceSnapshot(studentId);

    if (snapshot && snapshot.subjectWiseAttendance && Object.keys(snapshot.subjectWiseAttendance).length > 0) {
        return Object.entries(snapshot.subjectWiseAttendance).map(([subject, data]) => {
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
    }

    // Phase 2: Aggregation Fallback
    const student = await Student.findById(studentId);
    if (!student) return [];

    const aggregation = await Assignment.aggregate([
        {
            $match: {
                classId: student.classId,
                status: "Active"
            }
        },
        {
            $lookup: {
                from: "subjects",
                localField: "subjectId",
                foreignField: "_id",
                as: "subjectDetails"
            }
        },
        { $unwind: { path: "$subjectDetails", preserveNullAndEmptyArrays: true } },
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
                subjectName: { $first: { $ifNull: ["$subjectDetails.name", "General"] } },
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

    // Map to frontend expected format
    return aggregation.map(item => ({
        subject: item.subjectName || "General",
        totalClasses: item.totalClasses,
        present: item.present,
        absent: item.absent,
        attendancePercentage: item.attendancePercentage,
        status: item.attendancePercentage >= 85 ? "Good" : (item.attendancePercentage >= 70 ? "Average" : "Poor")
    }));
};
