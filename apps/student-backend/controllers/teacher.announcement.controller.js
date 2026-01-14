import Announcement from '../models/announcement.model.js';
import Teacher from '../models/teacher.model.js';
import TeacherClassMap from '../models/teacherClassMap.model.js';
import Class from '../models/class.model.js';
import Subject from '../models/subject.model.js';

/**
 * GET /api/teacher/announcements
 * Get all announcements created by the logged-in teacher
 */
export const getTeacherAnnouncements = async (req, res) => {
    try {
        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const query = { teacherId: teacher._id };

        const announcements = await Announcement.find(query)
            .populate('classId', 'name')
            .populate('subjectId', 'name')
            .sort({ isPinned: -1, createdAt: -1 });

        const data = announcements.map(ann => ({
            _id: ann._id,
            title: ann.title,
            message: ann.message,
            type: ann.type,
            classId: ann.classId?._id || ann.classId,
            className: ann.classId?.name || 'N/A',
            subjectId: ann.subjectId?._id || ann.subjectId,
            subjectName: ann.subjectId?.name || 'N/A',
            issuedDate: ann.issuedDate,
            isPinned: ann.isPinned,
            createdAt: ann.createdAt
        }));

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Get Teacher Announcements Error:", error);
        res.status(500).json({ success: false, message: "Error fetching announcements" });
    }
};

/**
 * POST /api/teacher/announcements
 * Create a new announcement
 */
export const createAnnouncement = async (req, res) => {
    try {
        const { classId, subjectId, title, message, type, isPinned } = req.body;

        // Validate required fields
        if (!classId || !title || !message) {
            return res.status(400).json({
                success: false,
                message: "Class, title, and message are required"
            });
        }

        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        // Verify teacher is assigned to this class (and subject if provided)
        const query = {
            teacherId: teacher._id,
            classId
        };

        if (subjectId) {
            query.subjectId = subjectId;
        }

        const isAuthorized = await TeacherClassMap.exists(query);
        if (!isAuthorized) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to create announcements for this class" + (subjectId ? " and subject" : "")
            });
        }

        // Get class details for targetGrade
        const classDoc = await Class.findById(classId);
        if (!classDoc) {
            return res.status(404).json({ success: false, message: "Class not found" });
        }

        const newAnnouncement = new Announcement({
            title,
            message,
            type: type || 'General',
            teacherId: teacher._id,
            classId,
            subjectId: subjectId || null,
            isPinned: isPinned || false,
            issuedBy: {
                name: teacher.name,
                role: 'TEACHER'
            },
            createdByRole: 'TEACHER',
            createdBy: req.user.userId,
            recipients: 'STUDENTS',
            target: 'CLASS',
            targetGrade: classDoc.name
        });

        await newAnnouncement.save();

        res.status(201).json({
            success: true,
            message: "Announcement created successfully",
            data: newAnnouncement
        });
    } catch (error) {
        console.error("Create Announcement Error:", error);
        res.status(500).json({ success: false, message: "Error creating announcement" });
    }
};

/**
 * PUT /api/teacher/announcements/:announcementId
 * Update an existing announcement
 */
export const updateAnnouncement = async (req, res) => {
    try {
        const { announcementId } = req.params;
        const { title, message, type, isPinned } = req.body;

        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const announcement = await Announcement.findById(announcementId);
        if (!announcement) {
            return res.status(404).json({ success: false, message: "Announcement not found" });
        }

        // Verify ownership
        if (announcement.teacherId.toString() !== teacher._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can only edit your own announcements"
            });
        }

        // Update fields
        if (title) announcement.title = title;
        if (message) announcement.message = message;
        if (type) announcement.type = type;
        if (typeof isPinned === 'boolean') announcement.isPinned = isPinned;

        await announcement.save();

        res.status(200).json({
            success: true,
            message: "Announcement updated successfully",
            data: announcement
        });
    } catch (error) {
        console.error("Update Announcement Error:", error);
        res.status(500).json({ success: false, message: "Error updating announcement" });
    }
};

/**
 * DELETE /api/teacher/announcements/:announcementId
 * Delete an announcement
 */
export const deleteAnnouncement = async (req, res) => {
    try {
        const { announcementId } = req.params;

        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const announcement = await Announcement.findById(announcementId);
        if (!announcement) {
            return res.status(404).json({ success: false, message: "Announcement not found" });
        }

        // Verify ownership
        if (announcement.teacherId.toString() !== teacher._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own announcements"
            });
        }

        await Announcement.findByIdAndDelete(announcementId);

        res.status(200).json({
            success: true,
            message: "Announcement deleted successfully"
        });
    } catch (error) {
        console.error("Delete Announcement Error:", error);
        res.status(500).json({ success: false, message: "Error deleting announcement" });
    }
};
/**
 * GET /api/teacher/home/announcements
 * Get Admin announcements for teachers and latest teacher announcements
 */
export const getTeacherHomeAnnouncements = async (req, res) => {
    try {
        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        // 1. Admin Announcements Query
        const adminQuery = {
            $or: [
                { createdByRole: "ADMIN" },
                { "issuedBy.role": "ADMIN", createdByRole: { $exists: false } }
            ],
            recipients: { $in: ["ALL", "TEACHERS"] }
        };

        const adminAnnouncements = await Announcement.find(adminQuery)
            .sort({ isPinned: -1, createdAt: -1 })
            .limit(10)
            .lean();

        // Format
        const format = (ann) => ({
            _id: ann._id,
            title: ann.title,
            message: ann.message,
            description: ann.description || ann.message,
            type: ann.type || "General",
            source: "ADMIN",
            issuedBy: ann.issuedBy || { name: "System", role: "ADMIN" },
            issuedDate: ann.issuedDate || ann.createdAt,
            isPinned: ann.isPinned,
            createdAt: ann.createdAt
        });

        res.status(200).json({
            success: true,
            data: {
                adminAnnouncements: adminAnnouncements.map(format)
            }
        });
    } catch (error) {
        console.error("Get Teacher Home Announcements Error:", error);
        res.status(500).json({ success: false, message: "Error fetching home announcements" });
    }
};
