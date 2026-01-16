import * as attendanceService from '../services/attendance.service.js';
import Parent from '../models/parent.model.js';
import Student from '../models/student.model.js';
import AttendanceSnapshot from '../models/attendanceSnapshot.model.js';
import mongoose from 'mongoose';
import Course from '../models/course.model.js';

const monthOrder = {
    'January': 1, 'February': 2, 'March': 3, 'April': 4, 'May': 5, 'June': 6,
    'July': 7, 'August': 8, 'September': 9, 'October': 10, 'November': 11, 'December': 12
};

/**
 * Helper: Resolve Child Access
 * Needs to ensure the parent is allowed to view this child's data
 */
const resolveChild = async (req, studentId) => {
    // 1. Get Logged In Parent
    if (!req.user || !req.user.parentId) throw new Error("Parent not authenticated");

    const parent = await Parent.findById(req.user.parentId).populate('studentIds');
    if (!parent) throw new Error("Parent not found");

    if (!parent.studentIds || parent.studentIds.length === 0) {
        throw new Error("No children linked to parent");
    }

    let targetStudent = null;

    if (studentId) {
        // Try match by _id (if valid ObjectId)
        targetStudent = parent.studentIds.find(s => s._id.toString() === studentId);

        // If not found, try match by custom studentId
        if (!targetStudent) {
            targetStudent = parent.studentIds.find(s => s.studentId === studentId);
        }

        if (!targetStudent) {
            throw new Error("Unauthorized access to this student or student not found");
        }
    } else {
        // Default to first child
        targetStudent = parent.studentIds[0];
    }

    return targetStudent;
};

/**
 * Helper: Resolve Attendance Snapshot
 * Implements the mandatory fallback logic: Current Month -> Latest Snapshot
 */
const resolveAttendanceSnapshot = async (studentId) => {
    if (!studentId) return null;

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonthName = now.toLocaleString('default', { month: 'long' });

    // Step 1: Try current month/year
    const currentSnapshot = await AttendanceSnapshot.findOne({
        studentId: studentId,
        year: currentYear,
        month: currentMonthName
    }).lean();

    if (currentSnapshot) return currentSnapshot;

    // Step 2: Fallback to latest available
    const allSnapshots = await AttendanceSnapshot.find({ studentId: studentId }).lean();

    if (!allSnapshots || allSnapshots.length === 0) return null;

    // Sort: Year DESC -> Month DESC -> CreatedAt DESC
    const sorted = allSnapshots.sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        const m1 = a.monthIndex || monthOrder[a.month] || 0;
        const m2 = b.monthIndex || monthOrder[b.month] || 0;
        if (m1 !== m2) return m2 - m1;
        return (new Date(b.createdAt || 0)) - (new Date(a.createdAt || 0));
    });

    return sorted[0];
};

export const getAttendanceHeader = async (req, res) => {
    try {
        const student = await resolveChild(req, req.query.studentId);

        // REUSE LOGIC: Call the shared service that Student Dashboard uses
        // This calculates stats from raw Attendance collection OR snapshots as defined in service
        const summary = await attendanceService.getAttendanceSummary(student._id);

        // Construct format expected by StudentDetailsPage ProfileHeader
        const response = {
            student: {
                name: student.name,
                studentId: student.studentId,
                class: student.class,
                avatar: student.profileImage || null
            },
            summary: summary // Service returns { totalClasses, attended, absent, leaves, attendancePercentage }
        };

        res.status(200).json(response);
    } catch (error) {
        console.error("Parent Attendance Header Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getAttendanceSummary = async (req, res) => {
    try {
        const student = await resolveChild(req, req.query.studentId);

        // REUSE LOGIC: Call the shared service
        // Front-end expects flat keys for vertical metric cards
        const data = await attendanceService.getAttendanceSummary(student._id);

        // Map keys to match Parent Frontend (StudentDetailsPage.jsx) expectations
        // Service returns: { totalClasses, attended, absent, leaves, attendancePercentage }
        const response = {
            totalPresent: data.attended,
            totalAbsent: data.absent,
            totalLeaves: data.leaves,
            attendancePercentage: data.attendancePercentage,
            totalClasses: data.totalClasses
        };

        res.status(200).json(response);
    } catch (error) {
        console.error("Parent Attendance Summary Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getMonthlyAttendance = async (req, res) => {
    try {
        const student = await resolveChild(req, req.query.studentId);

        // 1. Get Overall Summary (Single Source of Truth)
        // This ensures "Current Attendance" matches "Summary cards"
        const summary = await attendanceService.getAttendanceSummary(student._id);

        let currentPercentage = 0;
        if (summary.totalClasses > 0) {
            currentPercentage = Math.round((summary.attended / summary.totalClasses) * 100);
        }

        const TARGET_ATTENDANCE = 90;
        const progressPercentage = Math.min(
            Math.round((currentPercentage / TARGET_ATTENDANCE) * 100),
            100
        );

        const response = {
            attendanceGoal: {
                target: TARGET_ATTENDANCE,
                current: currentPercentage,
                progress: progressPercentage
            }
        };

        res.status(200).json(response);
    } catch (error) {
        console.error("Parent Monthly Attendance Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getSubjectWiseAttendance = async (req, res) => {
    try {
        const student = await resolveChild(req, req.query.studentId);

        // REUSE LOGIC: Call the shared service
        const data = await attendanceService.getSubjectWiseAttendance(student._id);

        // Map and Resolve Course Names
        const mappedData = await Promise.all(data.map(async (item) => {
            let courseName = item.subject;

            // If subject looks like an ID, try to find it
            if (mongoose.Types.ObjectId.isValid(item.subject)) {
                const course = await Course.findById(item.subject);
                if (course) courseName = course.name;
            }

            return {
                ...item,
                course: courseName, // For Frontend TopStudentsTable Compatibility
                courseName: courseName // For spec compliance
            };
        }));

        res.status(200).json({ success: true, subjects: mappedData });
    } catch (error) {
        console.error("Parent Subject Attendance Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};


