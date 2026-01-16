import Student from '../models/student.model.js';
import * as attendanceService from '../services/attendance.service.js';

const getStudentId = (req) => req.user?.studentId || req.query.studentId;

/**
 * Reused Logic wrapper for Student Controller
 */

export const getAttendanceSummary = async (req, res) => {
    try {
        const student = await Student.findOne({ userId: req.user.userId });
        if (!student) {
            return res.status(200).json({ totalClasses: 0, attended: 0, absent: 0, leaves: 0, attendancePercentage: 0 });
        }
        const data = await attendanceService.getAttendanceSummary(student._id);
        res.status(200).json(data);
    } catch (error) {
        console.error('Error in getAttendanceSummary:', error);
        res.status(200).json({ totalClasses: 0, attended: 0, absent: 0, leaves: 0, attendancePercentage: 0 });
    }
};

export const getHeaderStats = async (req, res) => {
    // Legacy mapping: header stats is effectively same as summary for now
    return getAttendanceSummary(req, res);
};

export const getMonthlyRate = async (req, res) => {
    try {
        const student = await Student.findOne({ userId: req.user.userId });
        if (!student) return res.status(200).json({ year: new Date().getFullYear(), monthlyRates: [] });

        const data = await attendanceService.getMonthlyAttendance(student._id);
        res.status(200).json(data);
    } catch (error) {
        console.error('Error in getMonthlyRate:', error);
        res.status(200).json({ year: new Date().getFullYear(), monthlyRates: [] });
    }
};

// Alias specifically for route phase 2a
export const getMonthlyAttendance = getMonthlyRate;

export const getSubjectWiseAttendance = async (req, res) => {
    try {
        const student = await Student.findOne({ userId: req.user.userId });
        if (!student) return res.status(200).json([]);

        const data = await attendanceService.getSubjectWiseAttendance(student._id);
        res.status(200).json(data);
    } catch (error) {
        console.error('Error in getSubjectWiseAttendance:', error);
        res.status(200).json([]);
    }
};

// Alias for route phase 2b
export const getSubjectAttendance = getSubjectWiseAttendance;
