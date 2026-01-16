import Assignment from '../models/assignment.model.js';
import Student from '../models/student.model.js';
import Submission from '../models/submission.model.js';

const getAuthenticatedStudent = async (req) => {
    if (!req.user?.userId) return null;
    return await Student.findOne({ userId: req.user.userId });
};

// Helper to get start and end of "Today"
const getTodayRange = () => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 1);
    return { start, end };
};

export const getAssignmentsSummary = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(200).json({ total: 0, pending: 0, submitted: 0, overdue: 0 });

        const assignments = await Assignment.find({
            classId: student.classId,
            createdAt: { $gte: student.createdAt }
        }).lean();
        const submissions = await Submission.find({ studentId: student._id }).lean();

        const submittedAsgIds = new Set(submissions.map(s => s.assignmentId.toString()));
        const now = new Date();
        now.setHours(0, 0, 0, 0);

        let pending = 0;
        let submitted = 0;
        let overdue = 0;

        assignments.forEach(asg => {
            if (submittedAsgIds.has(asg._id.toString())) {
                submitted++;
            } else {
                const due = new Date(asg.dueDate);
                due.setHours(0, 0, 0, 0);
                if (due < now) {
                    overdue++;
                } else {
                    pending++;
                }
            }
        });

        res.status(200).json({
            total: assignments.length,
            pending,
            submitted,
            overdue
        });
    } catch (error) {
        console.error("Error in getAssignmentsSummary:", error);
        res.status(200).json({ total: 0, pending: 0, submitted: 0, overdue: 0 });
    }
};

export const getAssignmentsList = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) {
            console.log("Student not found for session user ID:", req.user?.userId);
            return res.status(200).json([]);
        }

        const assignments = await Assignment.find({
            classId: student.classId,
            createdAt: { $gte: student.createdAt }
        })
            .populate('subjectId', 'name')
            .populate('teacherId', 'name')
            .sort({ dueDate: 1 })
            .lean();

        console.log(`Found ${assignments.length} assignments for class ${student.classId}`);

        const submissions = await Submission.find({ studentId: student._id }).lean();
        const submissionMap = new Map(submissions.map(s => [s.assignmentId.toString(), s]));

        const result = assignments.map(asg => {
            const submission = submissionMap.get(asg._id.toString());
            let status = "Pending";

            if (submission) {
                status = submission.status || "Submitted";
            } else if (new Date(asg.dueDate) < new Date()) {
                status = "Overdue";
            }

            return {
                assignmentId: asg._id,
                subject: asg.subjectId?.name || 'N/A',
                teacher: asg.teacherId?.name || 'N/A',
                title: asg.title,
                dueDate: asg.dueDate.toISOString().split('T')[0],
                status: status,
                grade: submission?.grade || null,
                feedback: submission?.feedback || null
            };
        });

        res.status(200).json(result);
    } catch (error) {
        console.error("Error in getAssignmentsList:", error);
        res.status(200).json([]);
    }
};

export const getSubmitTodayAssignments = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        if (!student) return res.status(200).json([]);

        const { start, end } = getTodayRange();

        const todayAssignments = await Assignment.find({
            classId: student.classId,
            createdAt: { $gte: student.createdAt },
            dueDate: {
                $gte: start,
                $lt: end
            }
        }).populate('subjectId', 'name').lean();

        const submissions = await Submission.find({ studentId: student._id }).lean();
        const submittedAsgIds = new Set(submissions.map(s => s.assignmentId.toString()));

        const result = todayAssignments
            .filter(asg => !submittedAsgIds.has(asg._id.toString()))
            .map(asg => ({
                assignmentId: asg._id,
                subject: asg.subjectId?.name || 'N/A',
                title: asg.title,
                dueDate: asg.dueDate.toISOString().split('T')[0]
            }));

        res.status(200).json(result);
    } catch (error) {
        console.error("Error in getSubmitTodayAssignments:", error);
        res.status(200).json([]);
    }
};

export const downloadAssignmentFile = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        const { assignmentId } = req.params;

        if (!student || !assignmentId) return res.status(200).json({});

        const assignment = await Assignment.findOne({
            _id: assignmentId,
            classId: student.classId
        }).lean();

        if (!assignment) return res.status(200).json({});

        res.status(200).json({
            assignmentId: assignment._id,
            fileUrl: assignment.fileUrl || "/files/mock-document.pdf"
        });
    } catch (error) {
        console.error("Error in downloadAssignmentFile:", error);
        res.status(200).json({});
    }
};

export const submitAssignment = async (req, res) => {
    try {
        const student = await getAuthenticatedStudent(req);
        const { assignmentId } = req.params;
        const { fileUrl } = req.body;

        if (!student || !assignmentId || !fileUrl) {
            return res.status(400).json({ success: false, message: "Missing required fields" });
        }

        const assignment = await Assignment.findOne({
            _id: assignmentId,
            classId: student.classId
        });

        if (!assignment) {
            return res.status(404).json({ success: false, message: "Assignment not found or not for your class" });
        }

        // Check if already submitted
        const existingSubmission = await Submission.findOne({
            assignmentId: assignment._id,
            studentId: student._id
        });

        if (existingSubmission) {
            return res.status(400).json({ success: false, message: "Assignment already submitted" });
        }

        const newSubmission = new Submission({
            submissionId: `SUB${Date.now()}`,
            assignmentId: assignment._id,
            studentId: student._id,
            fileUrl,
            submissionDate: new Date(),
            status: 'Submitted'
        });

        await newSubmission.save();

        res.status(201).json({
            success: true,
            message: "Assignment submitted successfully",
            data: newSubmission
        });
    } catch (error) {
        console.error("Error in submitAssignment:", error);
        res.status(500).json({ success: false, message: "Error submitting assignment" });
    }
};
