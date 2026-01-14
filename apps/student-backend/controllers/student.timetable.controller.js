import Timetable from '../models/timetable.model.js';
import Student from '../models/student.model.js';

/**
 * Helper to get date string in YYYY-MM-DD format
 */
const getDateString = (date) => {
    return date.toISOString().split('T')[0];
};

/**
 * GET /api/student/timetable/today
 */
export const getTodayClasses = async (req, res) => {
    try {
        const student = await Student.findOne({ userId: req.user.userId });
        if (!student) return res.status(404).json({ success: false, message: "Student not found" });

        const today = getDateString(new Date());

        const classes = await Timetable.find({
            classId: student.classId,
            date: today,
            status: "SCHEDULED"
        })
            .populate('subjectId', 'name')
            .populate('teacherId', 'name')
            .sort({ startTime: 1 });

        const response = classes.map(c => ({
            subjectName: c.subjectId?.name,
            teacherName: c.teacherId?.name,
            startTime: c.startTime,
            endTime: c.endTime,
            mode: c.mode,
            room: c.room,
            date: c.date
        }));

        res.status(200).json(response);
    } catch (error) {
        console.error("Today Classes Error:", error);
        res.status(500).json({ success: false, message: "Error fetching today's classes" });
    }
};

/**
 * GET /api/student/timetable/tomorrow
 */
export const getTomorrowClasses = async (req, res) => {
    try {
        const student = await Student.findOne({ userId: req.user.userId });
        if (!student) return res.status(404).json({ success: false, message: "Student not found" });

        const tomorrowDate = new Date();
        tomorrowDate.setDate(tomorrowDate.getDate() + 1);
        const tomorrow = getDateString(tomorrowDate);

        const classes = await Timetable.find({
            classId: student.classId,
            date: tomorrow,
            status: "SCHEDULED"
        })
            .populate('subjectId', 'name')
            .populate('teacherId', 'name')
            .sort({ startTime: 1 });

        const response = classes.map(c => ({
            subjectName: c.subjectId?.name,
            teacherName: c.teacherId?.name,
            startTime: c.startTime,
            endTime: c.endTime,
            mode: c.mode,
            room: c.room,
            date: c.date
        }));

        res.status(200).json(response);
    } catch (error) {
        console.error("Tomorrow Classes Error:", error);
        res.status(500).json({ success: false, message: "Error fetching tomorrow's classes" });
    }
};

/**
 * GET /api/student/timetable/upcoming
 */
export const getUpcomingClasses = async (req, res) => {
    try {
        const student = await Student.findOne({ userId: req.user.userId });
        if (!student) return res.status(404).json({ success: false, message: "Student not found" });

        const tomorrowDate = new Date();
        tomorrowDate.setDate(tomorrowDate.getDate() + 1);
        const tomorrow = getDateString(tomorrowDate);

        const classes = await Timetable.find({
            classId: student.classId,
            date: { $gt: tomorrow },
            status: "SCHEDULED"
        })
            .populate('subjectId', 'name')
            .populate('teacherId', 'name')
            .sort({ date: 1, startTime: 1 })
            .limit(10);

        const response = classes.map(c => ({
            subjectName: c.subjectId?.name,
            teacherName: c.teacherId?.name,
            startTime: c.startTime,
            endTime: c.endTime,
            mode: c.mode,
            room: c.room,
            date: c.date
        }));

        res.status(200).json(response);
    } catch (error) {
        console.error("Upcoming Classes Error:", error);
        res.status(500).json({ success: false, message: "Error fetching upcoming classes" });
    }
};
