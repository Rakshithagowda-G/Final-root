import mongoose from 'mongoose';
import Subject from '../models/subject.model.js';
import Student from '../models/student.model.js';

/**
 * GET /api/student/subjects
 * Returns list of subjects for the authenticated student's assigned class
 */
export const getStudentSubjects = async (req, res) => {
    try {
        // Authenticated user ID from session
        const userId = req.user.userId;

        // Find student by userId
        const student = await Student.findOne({ userId });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student record not found."
            });
        }

        if (!student.classId) {
            return res.status(200).json({
                success: true,
                data: []
            });
        }

        // Fetch subjects for that class
        const subjects = await Subject.find({ classId: student.classId }).select('name');

        res.status(200).json({
            success: true,
            data: subjects
        });
    } catch (error) {
        console.error("Error fetching student subjects:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server Error while fetching subjects."
        });
    }
};
