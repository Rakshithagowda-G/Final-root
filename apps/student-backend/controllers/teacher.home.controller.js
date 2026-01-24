import Teacher from '../models/teacher.model.js';
import TeacherClassMap from '../models/teacherClassMap.model.js';
import Timetable from '../models/timetable.model.js';
import Assignment from '../models/assignment.model.js';
import Submission from '../models/submission.model.js';
import Exam from '../models/exam.model.js';
import Announcement from '../models/announcement.model.js';
import Message from '../models/message.model.js';
import User from '../models/User.js';

// Helper to get formatted date YYYY-MM-DD (IST approximation)
const getTodayStr = () => {
    const d = new Date();
    // Offset for IST (UTC+5:30)
    d.setMinutes(d.getMinutes() + 330);
    return d.toISOString().split('T')[0];
};

export const getStats = async (req, res) => {
    try {
        const userId = req.user.userId;
        const teacher = await Teacher.findOne({ userId });
        if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found' });

        const teacherId = teacher._id;

        // 1. My Classes
        const classesCount = (await TeacherClassMap.distinct('classId', { teacherId })).length;

        // 2. Today's Sessions
        const todayStr = getTodayStr();
        const todaySessions = await Timetable.countDocuments({ teacherId, date: todayStr });

        // 3. Pending Reviews
        const assignments = await Assignment.find({ teacherId }).select('_id');
        const assignmentIds = assignments.map(a => a._id);
        const pendingReviews = await Submission.countDocuments({
            assignmentId: { $in: assignmentIds },
            status: 'Submitted'
        });

        // 4. Upcoming Exams
        const upcomingExams = await Exam.countDocuments({
            teacherId,
            startTime: { $gt: new Date() }
        });

        // 5. Unread Messages Count (for badge)
        const unreadMessagesCount = await Message.countDocuments({
            receiverId: userId,
            read: false
        });

        res.json({
            success: true,
            data: {
                classes: classesCount,
                sessions: todaySessions,
                pendingReviews,
                upcomingExams,
                unreadMessages: unreadMessagesCount
            }
        });
    } catch (error) {
        console.error("Teacher Home Stats Error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch stats" });
    }
};

export const getTodayTimetable = async (req, res) => {
    try {
        const userId = req.user.userId;
        const teacher = await Teacher.findOne({ userId });
        if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found' });

        const todayStr = getTodayStr();
        const timetable = await Timetable.find({ teacherId: teacher._id, date: todayStr })
            .populate('classId', 'name')
            .populate('subjectId', 'name')
            .sort({ startTime: 1 });

        res.json({
            success: true,
            data: timetable
        });
    } catch (error) {
        console.error("Timetable Error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch timetable" });
    }
};

export const getPendingActions = async (req, res) => {
    try {
        const userId = req.user.userId;
        const teacher = await Teacher.findOne({ userId });
        if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found' });
        const teacherId = teacher._id;

        const actions = [];

        // 1. Pending Assignment Reviews
        const assignments = await Assignment.find({ teacherId }).select('_id title');
        const assignmentIds = assignments.map(a => a._id);

        const pendingSubmissions = await Submission.aggregate([
            { $match: { assignmentId: { $in: assignmentIds }, status: 'Submitted' } },
            { $group: { _id: '$assignmentId', count: { $sum: 1 } } }
        ]);

        for (const item of pendingSubmissions) {
            const assignment = assignments.find(a => a._id.toString() === item._id.toString());
            if (assignment) {
                actions.push({
                    type: 'REVIEW',
                    title: `Review ${assignment.title}`,
                    count: item.count,
                    id: assignment._id,
                    link: `/assignments/${assignment._id}/submissions` // Frontend link hint
                });
            }
        }

        // 2. Question Papers Pending Upload
        const pendingPapers = await Exam.find({
            teacherId,
            startTime: { $gt: new Date() },
            $or: [{ questionPaperUrl: { $exists: false } }, { questionPaperUrl: null }, { questionPaperUrl: '' }]
        }).select('_id title startTime');

        for (const exam of pendingPapers) {
            actions.push({
                type: 'UPLOAD_PAPER',
                title: `Upload Paper: ${exam.title}`,
                count: 1,
                id: exam._id,
                deadline: exam.startTime,
                link: `/exams` // Frontend link hint
            });
        }

        res.json({ success: true, data: actions });
    } catch (error) {
        console.error("Pending Actions Error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch pending actions" });
    }
};

export const getNotifications = async (req, res) => {
    try {
        const userId = req.user.userId;
        const teacher = await Teacher.findOne({ userId });
        if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found' });
        const teacherId = teacher._id;

        const notifications = [];

        // 1. Unread Messages
        const unreadMessages = await Message.find({
            receiverId: userId,
            read: false
        })
            .populate('senderId', 'name role')
            .sort({ createdAt: -1 })
            .limit(5);

        for (const msg of unreadMessages) {
            if (msg.senderId) {
                notifications.push({
                    type: 'NEW_MESSAGE',
                    id: msg._id,
                    chatId: msg.chatId,
                    sender: {
                        name: msg.senderId.name || 'Unknown',
                        role: msg.senderId.role || 'User'
                    },
                    messagePreview: msg.message.substring(0, 40) + (msg.message.length > 40 ? '...' : ''),
                    date: msg.createdAt,
                    read: false
                });
            }
        }

        // 2. Late Submissions
        const assignments = await Assignment.find({ teacherId }).select('_id title');
        const assignmentIds = assignments.map(a => a._id);

        const lateSubmissions = await Submission.find({
            assignmentId: { $in: assignmentIds },
            status: 'Late'
        }).populate('studentId', 'name').populate('assignmentId', 'title').limit(5).sort({ updatedAt: -1 });

        for (const sub of lateSubmissions) {
            if (sub.studentId && sub.assignmentId) {
                notifications.push({
                    type: 'LATE_SUBMISSION',
                    message: `${sub.studentId.name} submitted ${sub.assignmentId.title} late`,
                    date: sub.updatedAt,
                    read: true
                });
            }
        }

        // Sort by date and limit to 5
        notifications.sort((a, b) => new Date(b.date) - new Date(a.date));
        const finalNotifications = notifications.slice(0, 5);

        res.json({ success: true, data: finalNotifications });
    } catch (error) {
        console.error("Notifications Error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch notifications" });
    }
}

export const getAnnouncements = async (req, res) => {
    try {
        const announcements = await Announcement.find({
            $or: [{ 'issuedBy.role': 'ADMIN' }, { createdByRole: 'ADMIN' }]
        })
            .sort({ isPinned: -1, createdAt: -1 })
            .limit(5);

        res.json({ success: true, data: announcements });
    } catch (error) {
        console.error("Announcements Error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch announcements" });
    }
}
