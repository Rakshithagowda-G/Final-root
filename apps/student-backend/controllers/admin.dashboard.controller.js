import Student from '../models/student.model.js';
import Teacher from '../models/teacher.model.js';
import Parent from '../models/parent.model.js';
import Announcement from '../models/announcement.model.js';
import User from '../models/User.js';

export const getDashboardSummary = async (req, res) => {
    try {
        const [studentStats] = await Student.aggregate([
            {
                $lookup: {
                    from: 'users',
                    localField: 'userId',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            { $unwind: '$user' },
            { $match: { 'user.isActive': true } },
            { $count: 'count' }
        ]);

        const [parentStats] = await Parent.aggregate([
            {
                $lookup: {
                    from: 'users',
                    localField: 'userId',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            { $unwind: '$user' },
            { $match: { 'user.isActive': true } },
            { $count: 'count' }
        ]);

        const teacherCount = await Teacher.countDocuments({ isActive: true });

        res.json({
            success: true,
            data: {
                totalStudents: studentStats ? studentStats.count : 0,
                totalParents: parentStats ? parentStats.count : 0,
                totalTeachers: teacherCount || 0
            }
        });
    } catch (error) {
        console.error("Dashboard Stats Error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch dashboard stats" });
    }
};

export const getRecentAnnouncements = async (req, res) => {
    try {
        const announcements = await Announcement.find({
            $or: [
                { 'issuedBy.role': 'ADMIN' },
                { createdByRole: 'ADMIN' }
            ]
        })
            .sort({ isPinned: -1, createdAt: -1 })
            .limit(5)
            .select('title description recipients createdAt isPinned issuedBy');

        res.json({
            success: true,
            data: announcements
        });
    } catch (error) {
        console.error("Dashboard Announcement Error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch announcements" });
    }
};

export const getActiveUsersToday = async (req, res) => {
    try {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const activeUsersCount = await User.aggregate([
            {
                $match: {
                    lastLoginAt: { $gte: todayStart },
                    role: { $in: ['STUDENT', 'TEACHER'] },
                    isActive: true
                }
            },
            {
                $group: {
                    _id: '$role',
                    count: { $sum: 1 }
                }
            }
        ]);

        const stats = {
            students: 0,
            teachers: 0
        };

        activeUsersCount.forEach(group => {
            if (group._id === 'STUDENT') stats.students = group.count;
            if (group._id === 'TEACHER') stats.teachers = group.count;
        });

        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error("Active Users Error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch active users" });
    }
};
