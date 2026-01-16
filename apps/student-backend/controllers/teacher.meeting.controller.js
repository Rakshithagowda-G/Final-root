import Meeting from '../models/meeting.model.js';
import Teacher from '../models/teacher.model.js';
import User from '../models/User.js';

export const createMeeting = async (req, res) => {
    try {
        const userId = req.session?.userId || req.user?.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        // Find Teacher profile
        const teacher = await Teacher.findOne({ userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher profile not found" });
        }

        const {
            title,
            description,
            meetingLink,
            meetingType,
            classIds,
            targetAudience, // { students: bool, parents: bool }
            startTime,
            endTime,
            subjectIds
        } = req.body;

        // Validation
        if (!meetingLink) {
            return res.status(400).json({ success: false, message: "Meeting link is required" });
        }
        if (!classIds || classIds.length === 0) {
            return res.status(400).json({ success: false, message: "At least one class must be selected" });
        }
        if (new Date(startTime) >= new Date(endTime)) {
            return res.status(400).json({ success: false, message: "Start time must be before end time" });
        }

        const newMeeting = new Meeting({
            title,
            description,
            meetingLink,
            meetingType,
            classIds,
            subjectIds: subjectIds || [],
            teacherId: teacher._id, // Store Teacher ID
            targetAudience,
            startTime,
            endTime
        });

        await newMeeting.save();

        res.status(201).json({
            success: true,
            meeting: newMeeting,
            message: "Meeting scheduled successfully"
        });

    } catch (error) {
        console.error("Create Meeting Error:", error);
        res.status(500).json({ success: false, message: "Failed to create meeting" });
    }
};

export const getTeacherMeetings = async (req, res) => {
    try {
        const userId = req.session?.userId || req.user?.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const teacher = await Teacher.findOne({ userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher profile not found" });
        }

        let meetings = await Meeting.find({ teacherId: teacher._id })
            .populate('classIds', 'name grade section')
            .populate('subjectIds', 'name')
            .sort({ startTime: -1 })
            .lean();

        // Compute status for each
        const now = new Date();
        meetings = meetings.map(m => {
            let status = 'scheduled';
            if (now > m.endTime) status = 'completed';
            else if (now >= m.startTime && now <= m.endTime) status = 'live';

            return {
                ...m,
                status // Override DB status with computed status
            };
        });

        res.status(200).json({ success: true, meetings });

    } catch (error) {
        console.error("Get Teacher Meetings Error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch meetings" });
    }
};
