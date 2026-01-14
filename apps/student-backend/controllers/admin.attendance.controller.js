import Attendance from '../models/attendance.model.js';
import Assignment from '../models/assignment.model.js';
import Student from '../models/student.model.js';
import Subject from '../models/subject.model.js';
import Class from '../models/class.model.js';

/**
 * GET /api/admin/attendance
 * Admin side attendance overview for a specific class and optionally subject.
 */
export const getAdminAttendanceOverview = async (req, res) => {
    try {
        const { classId, subjectId, search } = req.query;

        if (!classId) {
            return res.status(400).json({
                success: false,
                message: "classId is required"
            });
        }

        // 1. Fetch Class and optionally Subject details for meta
        const classInfo = await Class.findById(classId);
        if (!classInfo) {
            return res.status(404).json({
                success: false,
                message: "Class not found"
            });
        }

        let subjectInfo = null;
        if (subjectId) {
            subjectInfo = await Subject.findById(subjectId);
        }

        // 2. Fetch all students in the class
        let studentQuery = { classId };
        const students = await Student.find(studentQuery);

        // 3. Count total assignments (the "classes") for this class/subject
        const assignmentFilter = { classId };
        if (subjectId) {
            assignmentFilter.subjectId = subjectId;
        }
        const totalClasses = await Assignment.countDocuments(assignmentFilter);

        // 4. Aggregate attendance for each student
        const studentAttendanceData = await Promise.all(students.map(async (student) => {
            const presentCount = await Attendance.countDocuments({
                studentId: student._id,
                classId,
                ...(subjectId && { subjectId }),
                status: 'PRESENT'
            });

            const attendancePercentage = totalClasses > 0
                ? Math.round((presentCount / totalClasses) * 100)
                : 0;

            return {
                studentId: student.studentId || student._id,
                studentName: student.name,
                totalClasses,
                present: presentCount,
                absent: totalClasses - presentCount,
                attendancePercentage
            };
        }));

        // 5. Apply search filter if provided (client-side style but on results)
        let filteredStudents = studentAttendanceData;
        if (search) {
            const query = search.toLowerCase();
            filteredStudents = studentAttendanceData.filter(s =>
                s.studentName.toLowerCase().includes(query) ||
                s.studentId.toLowerCase().includes(query)
            );
        }

        res.status(200).json({
            success: true,
            students: filteredStudents,
            meta: {
                className: classInfo.name,
                subjectName: subjectInfo ? subjectInfo.name : "All Subjects",
                totalStudents: students.length
            }
        });

    } catch (error) {
        console.error("Error in getAdminAttendanceOverview:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};
