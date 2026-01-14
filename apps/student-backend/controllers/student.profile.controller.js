import mongoose from 'mongoose';
import Student from '../models/student.model.js';
import StudentProfile from '../models/studentProfile.model.js';
import Parent from '../models/parent.model.js';
import User from '../models/User.js';

/**
 * GET /api/student/profile
 * Returns comprehensive student profile data for the authenticated student
 */
export const getProfile = async (req, res) => {
    try {
        // Authenticated user ID from session
        const userId = req.user.userId;

        // Find student by userId
        const student = await Student.findOne({ userId })
            .populate('userId', 'name email')
            .populate('classId', 'name')
            .populate({
                path: 'parentId',
                populate: {
                    path: 'userId',
                    select: 'name'
                }
            });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student record not found for this user."
            });
        }

        const profile = await StudentProfile.findOne({ studentId: student._id });

        res.status(200).json({
            success: true,
            data: {
                name: student.name || student.userId?.name || "N/A",
                email: student.userId?.email || "N/A",
                studentId: student.studentId,
                className: student.classId?.name || "N/A",
                parentName: student.parentId?.userId?.name || student.parentId?.name || "N/A",
                dateOfBirth: profile?.dateOfBirth || null,
                gender: profile?.gender || "N/A",
                profileImageUrl: profile?.profileImageUrl || "",
                address: profile?.address || {}
            }
        });
    } catch (error) {
        console.error("Error fetching student profile:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server Error while fetching profile."
        });
    }
};
