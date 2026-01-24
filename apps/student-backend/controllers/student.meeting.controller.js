import Meeting from '../models/meeting.model.js';
import Student from '../models/student.model.js';

export const getStudentMeetings = async (req, res) => {
    try {
        const userId = req.session?.userId || req.user?.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const student = await Student.findOne({ userId });
        if (!student) {
            return res.status(404).json({ success: false, message: "Student record not found" });
        }

        // Compute current time to filter out old meetings
        const now = new Date();

        // Logic:
        // 1. Match Class
        // 2. Audience includes Students
        // 3. StartTime >= Student Admission (createdAt)
        // 4. EndTime >= Now (Exclude completed meetings)
        const query = {
            classIds: student.classId,
            "targetAudience.students": true,
            startTime: { $gte: student.createdAt }, // Admission Date Rule
            endTime: { $gte: now } // Only show current or future meetings
        };

        let meetings = await Meeting.find(query)
            .populate('teacherId', 'name')
            .sort({ startTime: 1 }) // Upcoming first
            .lean();

        // Compute Status & Format
        const formattedMeetings = meetings.map(m => {
            let status = 'scheduled';
            if (now > m.endTime) status = 'completed';
            else if (now >= m.startTime && now <= m.endTime) status = 'live';

            return {
                _id: m._id,
                title: m.title,
                description: m.description,
                teacherName: m.teacherId?.name || "Teacher",
                startTime: m.startTime,
                endTime: m.endTime,
                meetingLink: m.meetingLink,
                meetingType: m.meetingType,
                status // Computed
            };
        });

        res.status(200).json({ success: true, meetings: formattedMeetings });

    } catch (error) {
        console.error("Get Student Meetings Error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch meetings" });
    }
};
