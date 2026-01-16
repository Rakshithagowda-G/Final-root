import Announcement from '../models/announcement.model.js';
import Student from '../models/student.model.js';

const getAuthenticatedStudent = async (req) => {
    if (!req.user?.userId) return null;
    return await Student.findOne({ userId: req.user.userId }).lean();
};

/**
 * Shared logic to fetch and format announcements for a student
 */
const fetchFilteredAnnouncements = async (req, limit = null) => {
    // 1. Resolve student strictly from authenticated session context
    const student = await getAuthenticatedStudent(req);

    if (!student) {
        console.warn(`Announcement Fetch Failed: No student record found for session userId: ${req.user?.userId}`);
        return { teacherAnnouncements: [], adminAnnouncements: [] };
    }

    const studentSchoolType = student.schoolType || student.educationLevel?.toUpperCase();
    const studentClassId = student.classId;

    // 2. Teacher Announcements Query
    // Show if: createdByRole === "TEACHER" AND classId === student.classId
    // Fallback: Also check old role field if createdByRole is missing
    const teacherQuery = {
        $or: [
            { createdByRole: "TEACHER" },
            { "issuedBy.role": "TEACHER", createdByRole: { $exists: false } }
        ],
        classId: studentClassId,
        createdAt: { $gte: student.createdAt }
    };

    // 3. Admin Announcements Query
    // Show if: createdByRole === "ADMIN" AND recipients in ["ALL", "STUDENTS"]
    // AND (schoolType is null OR schoolType matches OR classId matches)
    const adminQuery = {
        $or: [
            { createdByRole: "ADMIN" },
            { "issuedBy.role": "ADMIN", createdByRole: { $exists: false } }
        ],
        recipients: { $in: ["ALL", "STUDENTS"] },
        createdAt: { $gte: student.createdAt },
        $or: [
            { schoolType: null },
            { schoolType: { $in: [studentSchoolType, "ALL"] } },
            { classId: studentClassId }
        ]
    };

    // Fetch announcements with sorting (Pinned first, then Newest)
    let adminProm = Announcement.find(adminQuery)
        .populate('subjectId', 'name')
        .sort({ isPinned: -1, createdAt: -1 })
        .lean();

    let teacherProm = Announcement.find(teacherQuery)
        .populate('subjectId', 'name')
        .sort({ isPinned: -1, createdAt: -1 })
        .lean();

    if (limit) {
        adminProm = adminProm.limit(limit);
        teacherProm = teacherProm.limit(limit);
    }

    const [adminAnnouncements, teacherAnnouncements] = await Promise.all([adminProm, teacherProm]);

    const format = (a) => ({
        _id: a._id,
        title: a.title,
        message: a.description || a.message || a.content,
        issuedDate: a.issuedDate || a.createdAt,
        createdAt: a.createdAt,
        source: a.createdByRole || a.issuedBy?.role || "ADMIN",
        issuedBy: {
            role: a.createdByRole || a.issuedBy?.role || "ADMIN",
            name: a.issuedBy?.name || (a.createdByRole === "TEACHER" ? "Teacher" : "School Administration")
        },
        type: a.type || "General",
        subjectName: a.subjectId?.name || null,
        isPinned: a.isPinned || false
    });

    return {
        teacherAnnouncements: teacherAnnouncements.map(format),
        adminAnnouncements: adminAnnouncements.map(format)
    };
};

/**
 * GET /api/student/announcements
 * Returns full list of teacher and admin announcements
 */
export const getAnnouncements = async (req, res) => {
    try {
        const data = await fetchFilteredAnnouncements(req);
        res.status(200).json(data);
    } catch (error) {
        console.error("Get Student Announcements Error:", error);
        res.status(500).json({ success: false, message: "Error fetching announcements" });
    }
};

/**
 * GET /api/student/announcements/dashboard
 * GET /api/student/announcements/home
 * Returns latest 3 teacher and 3 admin announcements
 */
export const getAnnouncementsDashboard = async (req, res) => {
    try {
        const data = await fetchFilteredAnnouncements(req, 3);
        res.status(200).json(data);
    } catch (error) {
        console.error("Get Student Dashboard Announcements Error:", error);
        res.status(500).json({ success: false, message: "Error fetching announcements" });
    }
};

export const getAnnouncementsHome = getAnnouncementsDashboard;


