import Meeting from '../models/meeting.model.js';
import Parent from '../models/parent.model.js';
import Student from '../models/student.model.js';

export const getParentMeetings = async (req, res) => {
    try {
        const userId = req.session?.userId || req.user?.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const parent = await Parent.findOne({ userId }).populate('studentIds');
        if (!parent) {
            return res.status(404).json({ success: false, message: "Parent profile not found" });
        }

        const children = parent.studentIds; // Populated students
        if (!children || children.length === 0) {
            return res.status(200).json({ success: true, data: [] });
        }

        const results = [];

        for (const child of children) {
            // Logic per child:
            // 1. Match Class
            // 2. Audience includes Parents
            // 3. StartTime >= Child Admission (createdAt)
            const query = {
                classIds: child.classId,
                "targetAudience.parents": true,
                startTime: { $gte: child.createdAt } // CRITICAL: Admission Date Rule
            };

            let meetings = await Meeting.find(query)
                .populate('teacherId', 'name')
                .sort({ startTime: 1 })
                .lean();

            // Compute Status
            const now = new Date();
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
                    status
                };
            });

            results.push({
                studentId: child._id,
                studentName: child.name,
                meetings: formattedMeetings
            });
        }

        res.status(200).json({ success: true, data: results });

    } catch (error) {
        console.error("Get Parent Meetings Error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch meetings" });
    }
};
