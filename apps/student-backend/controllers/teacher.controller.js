import mongoose from 'mongoose';
import Teacher from '../models/teacher.model.js';
import TeacherClassMap from '../models/teacherClassMap.model.js';
import Student from '../models/student.model.js';
import User from '../models/User.js';
import Assignment from '../models/assignment.model.js';
import Class from '../models/class.model.js';
import Subject from '../models/subject.model.js';
import Submission from '../models/submission.model.js';
import Attendance from '../models/attendance.model.js';
import Timetable from '../models/timetable.model.js';

/**
 * GET /api/teacher/profile
 * Get current teacher's profile based on session
 */
export const getTeacherProfile = async (req, res) => {
    try {
        const teacher = await Teacher.findOne({ userId: req.user.userId }).populate('userId', 'email createdAt');

        if (!teacher) {
            return res.status(404).json({
                success: false,
                message: "Teacher profile not found."
            });
        }

        // Fetch subjects and classes
        const classMaps = await TeacherClassMap.find({ teacherId: teacher._id })
            .populate('classId', 'name')
            .populate('subjectId', 'name');

        const subjects = classMaps.map(map => ({
            name: map.subjectId?.name,
            className: map.classId?.name
        }));

        res.status(200).json({
            success: true,
            data: {
                name: teacher.name,
                email: teacher.userId?.email,
                phone: teacher.phone || 'N/A',
                qualification: teacher.qualification || 'N/A',
                experienceYears: teacher.experienceYears,
                gender: teacher.gender || 'N/A',
                address: {
                    city: teacher.address?.city || 'N/A',
                    state: teacher.address?.state || 'N/A',
                    country: teacher.address?.country || 'N/A'
                },
                joinedDate: teacher.createdAt || teacher.userId?.createdAt,
                subjects: subjects
            }
        });
    } catch (error) {
        console.error("Get Teacher Profile Error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error fetching teacher profile."
        });
    }
};

/**
 * GET /api/teacher/classes
 * Get all classes taught by the logged-in teacher
 */
export const getTeacherClasses = async (req, res) => {
    try {
        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const classMaps = await TeacherClassMap.find({ teacherId: teacher._id })
            .populate('classId', 'name')
            .populate('subjectId', 'name');

        const data = await Promise.all(classMaps.map(async (map) => {
            const studentCount = await Student.countDocuments({ classId: map.classId?._id });
            return {
                classId: map.classId?._id,
                className: map.classId?.name,
                subjectId: map.subjectId?._id,
                subjectName: map.subjectId?.name,
                totalStudents: studentCount
            };
        }));

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Get Teacher Classes Error:", error);
        res.status(500).json({ success: false, message: "Error fetching teacher classes" });
    }
};

/**
 * GET /api/teacher/classes/:classId/students
 * Get students for a specific class (only if teacher teaches that class)
 */
export const getClassStudents = async (req, res) => {
    try {
        const { classId } = req.params;
        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        // Verify teacher is assigned to this class
        const isAssigned = await TeacherClassMap.exists({ teacherId: teacher._id, classId });
        if (!isAssigned) {
            return res.status(403).json({ success: false, message: "Not authorized to view students of this class" });
        }

        const students = await Student.find({ classId })
            .populate('userId', 'email name')
            .select('name userId');

        const data = students.map(student => ({
            _id: student._id,
            name: student.name,
            email: student.userId?.email
        }));

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Get Class Students Error:", error);
        res.status(500).json({ success: false, message: "Error fetching class students" });
    }
};

/**
 * GET /api/teacher/subjects
 * Get all subjects taught by the teacher
 */
export const getTeacherSubjects = async (req, res) => {
    try {
        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const classMaps = await TeacherClassMap.find({ teacherId: teacher._id })
            .populate('classId', 'name')
            .populate('subjectId', 'name');

        const data = await Promise.all(classMaps.map(async (map) => {
            const studentCount = await Student.countDocuments({ classId: map.classId?._id });
            return {
                subjectId: map.subjectId?._id,
                subjectName: map.subjectId?.name,
                className: map.classId?.name,
                totalStudents: studentCount
            };
        }));

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Get Teacher Subjects Error:", error);
        res.status(500).json({ success: false, message: "Error fetching teacher subjects" });
    }
};

/**
 * GET /api/teacher/unique-classes
 * Get unique list of classes assigned to the teacher
 */
export const getTeacherUniqueClasses = async (req, res) => {
    try {
        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const classMaps = await TeacherClassMap.find({ teacherId: teacher._id })
            .populate('classId', 'name schoolType')
            .lean();

        // Use a Map to keep track of unique classes by ID
        const uniqueClassesMap = new Map();

        classMaps.forEach(map => {
            if (map.classId && !uniqueClassesMap.has(map.classId._id.toString())) {
                uniqueClassesMap.set(map.classId._id.toString(), {
                    _id: map.classId._id,
                    name: map.classId.name,
                    schoolType: map.classId.schoolType
                });
            }
        });

        const data = Array.from(uniqueClassesMap.values());

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Get Teacher Unique Classes Error:", error);
        res.status(500).json({ success: false, message: "Error fetching unique classes" });
    }
};

/**
 * GET /api/teacher/classes/:classId/subjects
 * Get subjects taught by the teacher in a specific class
 */
export const getTeacherClassSubjects = async (req, res) => {
    try {
        const { classId } = req.params;
        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const classMaps = await TeacherClassMap.find({
            teacherId: teacher._id,
            classId: classId
        })
            .populate('subjectId', 'name schoolType')
            .lean();

        const data = classMaps.map(map => ({
            _id: map.subjectId?._id,
            name: map.subjectId?.name,
            schoolType: map.subjectId?.schoolType
        })).filter(s => s._id);

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Get Teacher Class Subjects Error:", error);
        res.status(500).json({ success: false, message: "Error fetching class subjects" });
    }
};
/**
 * GET /api/teacher/assignments
 * Fetch all assignments created by the logged-in teacher
 */
export const getTeacherAssignments = async (req, res) => {
    try {
        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const assignments = await Assignment.find({ teacherId: teacher._id })
            .populate('classId', 'name')
            .populate('subjectId', 'name')
            .sort({ createdAt: -1 });

        const data = assignments.map(asg => ({
            _id: asg._id,
            title: asg.title,
            description: asg.description,
            className: asg.classId?.name || 'N/A',
            subjectName: asg.subjectId?.name || 'N/A',
            dueDate: asg.dueDate,
            assignedDate: asg.assignedDate,
            status: asg.status,
            fileUrl: asg.fileUrl
        }));

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Get Teacher Assignments Error:", error);
        res.status(500).json({ success: false, message: "Error fetching assignments" });
    }
};

/**
 * POST /api/teacher/assignments
 * Create a new assignment
 */
export const createAssignment = async (req, res) => {
    try {
        const { classId, subjectId, title, description, dueDate, fileUrl } = req.body;

        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        // Verify teacher teaches this class and subject
        const isAuthorized = await TeacherClassMap.exists({
            teacherId: teacher._id,
            classId,
            subjectId
        });

        if (!isAuthorized) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to assign work to this class and subject."
            });
        }

        const newAssignment = new Assignment({
            assignmentId: `ASG${Date.now()}`,
            teacherId: teacher._id,
            classId,
            subjectId,
            title,
            description,
            dueDate: new Date(dueDate),
            fileUrl
        });

        await newAssignment.save();

        res.status(201).json({
            success: true,
            message: "Assignment created successfully",
            data: newAssignment
        });
    } catch (error) {
        console.error("Create Assignment Error:", error);
        res.status(500).json({ success: false, message: "Error creating assignment" });
    }
};

/**
 * GET /api/teacher/assignments/:assignmentId/submissions
     * Get all student submissions for a specific assignment
     */
export const getAssignmentSubmissions = async (req, res) => {
    try {
        const { assignmentId } = req.params;

        console.log('=== FETCHING SUBMISSIONS ===');
        console.log('Requested assignmentId:', assignmentId);

        if (!assignmentId || assignmentId === 'undefined') {
            return res.status(400).json({
                success: false,
                message: "Assignment ID is required to fetch submissions."
            });
        }

        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        console.log('Teacher found:', teacher._id);

        // Find assignment by either _id or custom assignmentId to be robust
        let assignment;
        if (mongoose.Types.ObjectId.isValid(assignmentId)) {
            assignment = await Assignment.findOne({ _id: assignmentId, teacherId: teacher._id });
        } else {
            assignment = await Assignment.findOne({ assignmentId, teacherId: teacher._id });
        }

        if (!assignment) {
            console.log('❌ Assignment not found or unauthorized');
            return res.status(404).json({ success: false, message: "Assignment not found or you are not authorized to view it." });
        }

        console.log('✅ Assignment found:', {
            _id: assignment._id,
            title: assignment.title,
            classId: assignment.classId,
            teacherId: assignment.teacherId
        });

        // Fetch submissions strictly linked to this assignment's MongoDB _id
        // assignment._id is already an ObjectId, no conversion needed
        const submissions = await Submission.find({ assignmentId: assignment._id })
            .populate('studentId', 'name studentId')
            .lean();

        console.log(`Found ${submissions.length} submissions for assignment ${assignment._id}`);

        if (submissions.length > 0) {
            console.log('Sample submission:', {
                _id: submissions[0]._id,
                assignmentId: submissions[0].assignmentId,
                studentId: submissions[0].studentId,
                status: submissions[0].status
            });
        }

        // Map data to ensure it meets frontend expectations while remaining robust
        const data = submissions.map(sub => ({
            _id: sub._id,
            studentId: {
                name: sub.studentId?.name || "N/A",
                studentId: sub.studentId?.studentId || "N/A"
            },
            submissionDate: sub.submissionDate,
            fileUrl: sub.fileUrl,
            status: sub.status,
            grade: sub.grade,
            feedback: sub.feedback,
            assignmentId: sub.assignmentId // Include for reference
        }));

        console.log('Returning', data.length, 'submissions to frontend');

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Get Assignment Submissions Error:", error);
        res.status(500).json({ success: false, message: "Error fetching submissions" });
    }
};

/**
 * POST /api/teacher/submissions/:submissionId/grade
 * Grade a student submission
 */
export const gradeSubmission = async (req, res) => {
    try {
        const { submissionId } = req.params;
        const { grade, feedback } = req.body;

        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const submission = await Submission.findById(submissionId).populate('assignmentId');
        if (!submission) {
            return res.status(404).json({ success: false, message: "Submission not found" });
        }

        // Check if teacher owns the assignment linked to this submission
        if (submission.assignmentId.teacherId.toString() !== teacher._id.toString()) {
            return res.status(403).json({ success: false, message: "Not authorized to grade this submission" });
        }

        submission.grade = grade;
        submission.feedback = feedback;
        submission.status = 'Reviewed';
        await submission.save();

        res.status(200).json({ success: true, message: "Submission graded successfully", data: submission });
    } catch (error) {
        console.error("Grade Submission Error:", error);
        res.status(500).json({ success: false, message: "Error grading submission" });
    }
};

/**
 * POST /api/teacher/submissions/:submissionId/review
 * Approve or decline a student submission (simple review)
 */
export const reviewSubmission = async (req, res) => {
    try {
        const { submissionId } = req.params;
        const { action } = req.body; // 'approve' or 'decline'

        if (!action || !['approve', 'decline'].includes(action.toLowerCase())) {
            return res.status(400).json({
                success: false,
                message: "Invalid action. Must be 'approve' or 'decline'"
            });
        }

        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const submission = await Submission.findById(submissionId).populate('assignmentId');
        if (!submission) {
            return res.status(404).json({ success: false, message: "Submission not found" });
        }

        // Check if teacher owns the assignment linked to this submission
        if (submission.assignmentId.teacherId.toString() !== teacher._id.toString()) {
            return res.status(403).json({ success: false, message: "Not authorized to review this submission" });
        }

        // Update status based on action
        submission.status = action.toLowerCase() === 'approve' ? 'Approved' : 'Declined';
        await submission.save();

        // Phase 1: Automated Attendance Logic
        try {
            const assignment = submission.assignmentId;
            const now = new Date();
            const creationDate = new Date(assignment.createdAt);
            const diffInHours = (now - creationDate) / (1000 * 60 * 60);

            // Marked PRESENT if approved within 24 hours of creation, otherwise ABSENT
            let attendanceStatus = 'ABSENT';
            if (submission.status === 'Approved' && diffInHours <= 24) {
                attendanceStatus = 'PRESENT';
            }

            await Attendance.findOneAndUpdate(
                { studentId: submission.studentId, assignmentId: assignment._id },
                {
                    teacherId: teacher._id,
                    classId: assignment.classId,
                    subjectId: assignment.subjectId,
                    status: attendanceStatus,
                    attendanceDate: now
                },
                { upsert: true, new: true }
            );
        } catch (attendanceError) {
            console.error("Error creating attendance record:", attendanceError);
            // We don't fail the submission review if attendance fails, but we log it
        }

        res.status(200).json({
            success: true,
            message: `Submission ${submission.status.toLowerCase()} successfully`,
            data: submission
        });
    } catch (error) {
        console.error("Review Submission Error:", error);
        res.status(500).json({ success: false, message: "Error reviewing submission" });
    }
};

/**
 * GET /api/teacher/timetable
 * Fetch teacher's teaching schedule
 */
export const getTeacherSchedule = async (req, res) => {
    try {
        const teacher = await Teacher.findOne({ userId: req.user.userId });
        if (!teacher) {
            return res.status(404).json({ success: false, message: "Teacher not found" });
        }

        const todayDate = new Date().toISOString().split('T')[0];
        const tomorrowDateObj = new Date();
        tomorrowDateObj.setDate(tomorrowDateObj.getDate() + 1);
        const tomorrowDate = tomorrowDateObj.toISOString().split('T')[0];

        const sessions = await Timetable.find({
            teacherId: teacher._id,
            status: "SCHEDULED"
        })
            .populate('classId', 'name')
            .populate('subjectId', 'name')
            .sort({ date: 1, startTime: 1 });

        const schedule = {
            today: [],
            tomorrow: [],
            upcoming: []
        };

        sessions.forEach(s => {
            const sessionData = {
                _id: s._id,
                className: s.classId?.name,
                subjectName: s.subjectId?.name,
                startTime: s.startTime,
                endTime: s.endTime,
                mode: s.mode,
                room: s.room,
                date: s.date
            };

            if (s.date === todayDate) {
                schedule.today.push(sessionData);
            } else if (s.date === tomorrowDate) {
                schedule.tomorrow.push(sessionData);
            } else if (s.date > tomorrowDate) {
                schedule.upcoming.push(sessionData);
            }
        });

        res.status(200).json({
            success: true,
            data: schedule
        });
    } catch (error) {
        console.error("Get Teacher Schedule Error:", error);
        res.status(500).json({ success: false, message: "Error fetching teaching schedule" });
    }
};

