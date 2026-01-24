import mongoose from 'mongoose';
import User from '../models/User.js';
import Teacher from '../models/teacher.model.js';
import Class from '../models/class.model.js';
import Subject from '../models/subject.model.js';
import Student from '../models/student.model.js';
import Parent from '../models/parent.model.js';
import TeacherClassMap from '../models/teacherClassMap.model.js';
import StudentProfile from '../models/studentProfile.model.js';
import Announcement from '../models/announcement.model.js';
import Timetable from '../models/timetable.model.js';
import Admin from '../models/admin.model.js';


/**
 * 1. createUser
 * Create user with role (ADMIN / TEACHER / STUDENT / PARENT)
 */
export const createUser = async (req, res) => {
    try {
        const { name, email, passwordHash, role, isActive } = req.body;

        if (!name || !email || !passwordHash || !role) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields: name, email, passwordHash, and role are required."
            });
        }

        const newUser = await User.create({
            name,
            email,
            passwordHash,
            role: role.toUpperCase(),
            isActive: isActive !== undefined ? isActive : true
        });

        // Exclude passwordHash from response
        const userResponse = newUser.toPublicJSON ? newUser.toPublicJSON() : {
            id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            isActive: newUser.isActive
        };

        res.status(201).json({
            success: true,
            data: userResponse
        });
    } catch (error) {
        console.error("Error in createUser:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

/**
 * 2. getAllUsers
 * Return list of users (exclude passwordHash)
 */
export const getUsers = async (req, res) => {
    try {
        const users = await User.find({}, '-passwordHash');
        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        console.error("Error in getAllUsers:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

/**
 * Get Logged-in Admin Profile
 */
export const getAdminProfile = async (req, res) => {
    try {
        const userId = req.user.userId;
        const admin = await Admin.findOne({ userId });

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin profile not found"
            });
        }

        res.status(200).json({
            success: true,
            data: {
                name: admin.name,
                email: admin.email,
                phone: admin.phone || "",
                profileImage: admin.profileImage || null,
                role: "ADMIN",
                createdAt: admin.createdAt
            }
        });
    } catch (error) {
        console.error("Error in getAdminProfile:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

/**
 * Update Admin Profile
 */
export const updateAdminProfile = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { name, phone, profileImage } = req.body;

        const admin = await Admin.findOne({ userId });
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin profile not found"
            });
        }

        if (name) admin.name = name;
        if (phone) admin.phone = phone;
        if (profileImage !== undefined) admin.profileImage = profileImage;

        await admin.save();

        // Also update name in User model if changed
        if (name) {
            await User.findByIdAndUpdate(userId, { name });
        }

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: {
                name: admin.name,
                email: admin.email,
                phone: admin.phone,
                profileImage: admin.profileImage,
                role: "ADMIN"
            }
        });
    } catch (error) {
        console.error("Error in updateAdminProfile:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

/**
 * 3. createClass
 * Create new Class
 */
export const createClass = async (req, res) => {
    try {
        const { name, academicYear } = req.body;

        if (!name || !academicYear) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields: name and academicYear are required."
            });
        }

        const newClass = await Class.create({
            name,
            academicYear
        });




        res.status(201).json({
            success: true,
            data: newClass
        });
    } catch (error) {
        console.error("Error in createClass:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

/**
 * 4. getAllClasses
 * Return all classes
 */
export const getClasses = async (req, res) => {
    try {
        const classes = await Class.find();
        res.status(200).json({
            success: true,
            count: classes.length,
            data: classes
        });
    } catch (error) {
        console.error("Error in getAllClasses:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

/**
 * 5. createSubject
 * Create subject for a class
 */
export const createSubject = async (req, res) => {
    try {
        const { name, classId } = req.body;

        if (!name || !classId) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields: name and classId are required."
            });
        }

        // Check for duplicate subject in same class
        const existingSubject = await Subject.findOne({ name, classId });
        if (existingSubject) {
            return res.status(409).json({
                success: false,
                message: `Subject "${name}" already exists for this class.`
            });
        }

        const newSubject = await Subject.create({
            name,
            classId
        });

        res.status(201).json({
            success: true,
            data: newSubject
        });
    } catch (error) {
        console.error("Error in createSubject:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

/**
 * 6. getAllSubjects
 * Return all subjects
 */
export const getSubjects = async (req, res) => {
    try {
        const subjects = await Subject.find().populate('classId');
        res.status(200).json({
            success: true,
            count: subjects.length,
            data: subjects
        });
    } catch (error) {
        console.error("Error in getAllSubjects:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

/**
 * 7. createStudent
 * Create full Student profile (User, Parent User, Parent Record, Student Record, Student Profile)
 * Nested structure: { student, parent, profile }
 * Note: Transactions are disabled as they require a MongoDB Replica Set.
 * Using sequential creation with manual validation instead.
 */
export const createStudent = async (req, res) => {
    console.log("Starting createStudent process...");
    try {
        const { student, parent, profile } = req.body;

        // Validation for nested objects
        if (!student || !parent || !profile) {
            console.error("Validation failed: missing sections");
            return res.status(400).json({
                success: false,
                message: "Missing required sections: student, parent, and profile are required."
            });
        }

        // Student field validation
        if (!student.name || !student.email || !student.studentId || !student.classId || !student.phone) {
            console.error("Validation failed: missing student fields", student);
            return res.status(400).json({
                success: false,
                message: "Missing required student fields: name, email, phone, studentId, and classId."
            });
        }

        // Parent field validation
        if (!parent.name || !parent.email || !parent.phone) {
            console.error("Validation failed: missing parent fields", parent);
            return res.status(400).json({
                success: false,
                message: "Missing required parent fields: name, email, and phone."
            });
        }

        // --- PRE-CREATION CHECKS ---
        // 1. Check if student email is already in use (User model)
        const existingStudentUser = await User.findOne({ email: student.email });
        if (existingStudentUser) {
            console.error("Conflict: Student email already in use", student.email);
            return res.status(409).json({
                success: false,
                message: `Student email "${student.email}" is already in use.`
            });
        }

        // 2. Check if studentId is already in use (Student model)
        const existingStudentId = await Student.findOne({ studentId: student.studentId });
        if (existingStudentId) {
            console.error("Conflict: Student ID already in use", student.studentId);
            return res.status(409).json({
                success: false,
                message: `Student ID "${student.studentId}" is already registered.`
            });
        }

        console.log("Basic validations passed. Starting document creation...");

        // --- SEQUENTIAL CREATION ---

        // 1. Get or Create Parent User
        let parentUser = await User.findOne({ email: parent.email });

        if (!parentUser) {
            console.log("Creating new Parent User...");
            parentUser = await User.create({
                name: parent.name,
                email: parent.email,
                phone: parent.phone || "",
                passwordHash: parent.passwordHash || "Parent@123",
                role: "PARENT"
            });
        }

        // 2. Get or Create Parent record
        let parentRecord = await Parent.findOne({ userId: parentUser._id });

        if (!parentRecord) {
            console.log("Creating new Parent Record...");
            parentRecord = await Parent.create({
                userId: parentUser._id,
                name: parent.name,
                phone: parent.phone || "",
                studentIds: []
            });
        }

        // 3. Create Student User
        console.log("Creating Student User...");
        const studentUser = await User.create({
            name: student.name,
            email: student.email,
            phone: student.phone || "",
            passwordHash: student.passwordHash || "Student@123",
            role: "STUDENT"
        });

        // 4. Create Student record
        console.log("Creating Student Record...");
        const studentRecord = await Student.create({
            userId: studentUser._id,
            studentId: student.studentId,
            name: student.name,
            classId: student.classId,
            parentId: parentRecord._id
        });

        // Link student back to parent record
        console.log("Linking Student to Parent...");
        await Parent.findByIdAndUpdate(parentRecord._id, {
            $push: { studentIds: studentRecord._id }
        });

        // 5. Create StudentProfile record
        console.log("Creating Student Profile...");
        const profileRecord = await StudentProfile.create({
            studentId: studentRecord._id,
            gender: profile.gender ? profile.gender.toUpperCase() : undefined,
            dateOfBirth: profile.dateOfBirth,
            profileImageUrl: profile.profileImageUrl || "",
            address: profile.address || {}
        });

        console.log("Successfully created all student documents.");
        res.status(201).json({
            success: true,
            message: "Student, Parent, and Profile documents created successfully.",
            data: {
                studentId: studentRecord.studentId,
                _id: studentRecord._id,
                parentId: parentRecord._id,
                profileId: profileRecord._id
            }
        });

    } catch (error) {
        console.error("FATAL ERROR in createStudent:", error);

        let errorMessage = error.message || "Internal Server Error during student creation";
        if (error.name === 'ValidationError') {
            errorMessage = `Schema Validation Error: ${Object.values(error.errors).map(e => e.message).join(', ')}`;
        } else if (error.code === 11000) {
            errorMessage = `Database Collision Error: A record with this unique value already exists. Key info: ${JSON.stringify(error.keyValue)}. If this is an email: null error, it means a stray index 'email_1' on the students collection needs to be dropped.`;
        }

        res.status(error.status || 500).json({
            success: false,
            message: errorMessage
        });
    }
};

/**
 * 8. getStudents
 * Return all students for Admin list with deep population
 * Fields: studentId, name, className, parentName, parentEmail, createdAt
 */
export const getStudents = async (req, res) => {
    try {
        const students = await Student.find()
            .populate('classId', 'name')
            .populate({
                path: 'parentId',
                populate: {
                    path: 'userId',
                    select: 'name email'
                }
            })
            .sort({ createdAt: -1 });

        const mappedData = students.map(student => ({
            _id: student._id,
            studentId: student.studentId,
            name: student.name,
            className: student.classId?.name || "N/A",
            parentName: student.parentId?.userId?.name || student.parentId?.name || "N/A",
            parentEmail: student.parentId?.userId?.email || "N/A",
            createdAt: student.createdAt
        }));

        res.status(200).json({
            success: true,
            count: mappedData.length,
            data: mappedData
        });
    } catch (error) {
        console.error("Error in getStudents:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server Error while fetching students list."
        });
    }
};




/**
 * 9. getStudentById
 * Return full details of a single student for the detailed view
 */
export const getStudentById = async (req, res) => {
    try {
        const { id } = req.params;

        const student = await Student.findById(id)
            .populate('userId', '-passwordHash')
            .populate('classId')
            .populate({
                path: 'parentId',
                populate: {
                    path: 'userId',
                    select: '-passwordHash'
                }
            });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        const profile = await StudentProfile.findOne({ studentId: student._id });

        res.status(200).json({
            success: true,
            data: {
                student: {
                    _id: student._id,
                    studentId: student.studentId,
                    name: student.name,
                    email: student.userId?.email,
                    phone: student.userId?.phone,
                    role: student.userId?.role,
                    class: student.classId
                },
                parent: {
                    _id: student.parentId?._id,
                    name: student.parentId?.name,
                    email: student.parentId?.userId?.email,
                    phone: student.parentId?.phone || student.parentId?.userId?.phone,
                    userId: student.parentId?.userId?._id
                },
                profile: profile || {}
            }
        });
    } catch (error) {
        console.error("Error in getStudentById:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server Error while fetching student details"
        });
    }
};

/**
 * 10. assignTeacher
 * Create TeacherClassMap
 */
export const assignTeacher = async (req, res) => {
    try {
        const { teacherId, classId, subjectId } = req.body;

        if (!teacherId || !classId || !subjectId) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields: teacherId, classId, and subjectId are required."
            });
        }

        const newMap = await TeacherClassMap.create({
            teacherId,
            classId,
            subjectId
        });

        res.status(201).json({
            success: true,
            data: newMap
        });
    } catch (error) {
        console.error("Error in assignTeacher:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

/**
 * 11. createTeacher
 * Create full Teacher profile (User, Teacher Record, TeacherClassMap)
 */
export const createTeacher = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            designation,
            qualification,
            experienceYears,
            gender,
            address,
            assignments // Array of { classId, subjectId }
        } = req.body;

        // 1. Validation
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email, and password are required."
            });
        }

        // 2. Prevent duplicate email (User model)
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "A user with this email already exists."
            });
        }

        // 3. Create User account
        const user = await User.create({
            name,
            email,
            passwordHash: password, // Will be hashed by pre-save hook
            role: "TEACHER",
            isActive: true
        });

        // 4. Create Teacher domain profile
        const teacher = await Teacher.create({
            userId: user._id,
            name,
            phone,
            designation: designation || "Teacher",
            qualification,
            experienceYears,
            gender: gender ? gender.toUpperCase() : undefined,
            address
        });

        // 5. Assign subjects and classes if provided
        if (assignments && Array.isArray(assignments)) {
            const mapRecords = assignments.map(a => ({
                teacherId: teacher._id,
                classId: a.classId,
                subjectId: a.subjectId
            }));

            if (mapRecords.length > 0) {
                await TeacherClassMap.insertMany(mapRecords);
            }
        }

        res.status(201).json({
            success: true,
            message: "Teacher created successfully",
            data: {
                teacherId: teacher._id,
                userId: user._id
            }
        });

    } catch (error) {
        console.error("Error in createTeacher:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error during teacher creation"
        });
    }
};

/**
 * 12. getTeachers
 * Return all teachers with populated user details and teaching assignments
 */
export const getTeachers = async (req, res) => {
    try {
        const teachers = await Teacher.find()
            .populate('userId', 'email isActive');

        // For each teacher, fetch their assignments
        const teachersWithAssignments = await Promise.all(teachers.map(async (teacher) => {
            const assignments = await TeacherClassMap.find({ teacherId: teacher._id })
                .populate('classId', 'name')
                .populate('subjectId', 'name');

            return {
                _id: teacher._id,
                userId: teacher.userId?._id,
                name: teacher.name,
                email: teacher.userId?.email,
                phone: teacher.phone,
                qualification: teacher.qualification,
                experienceYears: teacher.experienceYears,
                gender: teacher.gender,
                isActive: teacher.userId?.isActive ?? teacher.isActive,
                assignments: assignments.map(a => ({
                    class: a.classId?.name,
                    subject: a.subjectId?.name
                }))
            };
        }));

        res.status(200).json({
            success: true,
            count: teachersWithAssignments.length,
            data: teachersWithAssignments
        });
    } catch (error) {
        console.error("Error in getTeachers:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error while fetching teachers"
        });
    }
};

/**
 * 13. getTeacherById
 * Return single teacher with assignments
 */
export const getTeacherById = async (req, res) => {
    try {
        const { id } = req.params;
        const teacher = await Teacher.findById(id).populate('userId', 'email isActive');

        if (!teacher) {
            return res.status(404).json({
                success: false,
                message: "Teacher not found"
            });
        }

        const assignments = await TeacherClassMap.find({ teacherId: teacher._id })
            .populate('classId', 'name')
            .populate('subjectId', 'name');

        res.status(200).json({
            success: true,
            data: {
                ...teacher._doc,
                email: teacher.userId?.email,
                isActive: teacher.userId?.isActive,
                assignments: assignments.map(a => ({
                    classId: a.classId?._id,
                    className: a.classId?.name,
                    subjectId: a.subjectId?._id,
                    subjectName: a.subjectId?.name
                }))
            }
        });
    } catch (error) {
        console.error("Error in getTeacherById:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

/**
 * 14. updateTeacher
 * Update teacher profile and assignments
 */
export const updateTeacher = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name,
            email,
            phone,
            qualification,
            experienceYears,
            gender,
            address,
            isActive,
            assignments
        } = req.body;

        const teacher = await Teacher.findById(id);
        if (!teacher) {
            return res.status(404).json({
                success: false,
                message: "Teacher not found"
            });
        }

        // Update User info
        if (email || name || isActive !== undefined) {
            const userUpdate = {};
            if (name) userUpdate.name = name;
            if (email) userUpdate.email = email;
            if (isActive !== undefined) userUpdate.isActive = isActive;

            await User.findByIdAndUpdate(teacher.userId, userUpdate);
        }

        // Update Teacher info
        teacher.name = name || teacher.name;
        teacher.phone = phone || teacher.phone;
        teacher.qualification = qualification || teacher.qualification;
        teacher.experienceYears = experienceYears !== undefined ? experienceYears : teacher.experienceYears;
        teacher.gender = gender ? gender.toUpperCase() : teacher.gender;
        teacher.address = address || teacher.address;
        teacher.isActive = isActive !== undefined ? isActive : teacher.isActive;

        await teacher.save();

        // Update Assignments
        if (assignments && Array.isArray(assignments)) {
            // Simple approach: Delete existing and re-insert
            await TeacherClassMap.deleteMany({ teacherId: teacher._id });
            const mapRecords = assignments.map(a => ({
                teacherId: teacher._id,
                classId: a.classId,
                subjectId: a.subjectId
            }));
            if (mapRecords.length > 0) {
                await TeacherClassMap.insertMany(mapRecords);
            }
        }

        res.status(200).json({
            success: true,
            message: "Teacher updated successfully"
        });
    } catch (error) {
        console.error("Error in updateTeacher:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

/**
 * 15. createAnnouncement (Admin)
 */
export const createAnnouncement = async (req, res) => {
    try {
        const { title, description, recipients, schoolType, classId, type, isPinned } = req.body;

        if (!title || !description) {
            return res.status(400).json({ success: false, message: "Title and description are required." });
        }

        const announcement = await Announcement.create({
            title,
            message: description, // Mapping description to message for consistency
            description,
            type: type || "General",
            issuedBy: {
                name: "School Administration",
                role: "ADMIN"
            },
            createdByRole: "ADMIN",
            createdBy: req.user.userId,
            recipients: recipients || "ALL",
            schoolType: schoolType || null,
            classId: classId || null,
            isPinned: isPinned || false,
            target: (classId ? "CLASS" : (schoolType ? "SCHOOL" : "ALL_STUDENTS"))
        });

        res.status(201).json({
            success: true,
            message: "Announcement published successfully",
            data: announcement
        });
    } catch (error) {
        console.error("Error in createAnnouncement:", error);
        res.status(500).json({ success: false, message: "Error publishing announcement" });
    }
};

/**
 * 16. getAdminAnnouncements
 * Returns all announcements created by ADMIN role
 */
export const getAdminAnnouncements = async (req, res) => {
    try {
        const announcements = await Announcement.find({ createdByRole: "ADMIN" })
            .sort({ isPinned: -1, createdAt: -1 })
            .lean();

        res.status(200).json({
            success: true,
            data: announcements
        });
    } catch (error) {
        console.error("Error in getAdminAnnouncements:", error);
        res.status(500).json({ success: false, message: "Error fetching announcements" });
    }
};

/**
 * 17. createTimetable
 * Create a new timetable entry with overlap validation
 */
export const createTimetable = async (req, res) => {
    try {
        const { classId, subjectId, teacherId, date, startTime, endTime, mode, room } = req.body;

        if (!classId || !subjectId || !teacherId || !date || !startTime || !endTime) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields: classId, subjectId, teacherId, date, startTime, and endTime are required."
            });
        }

        // Check: Is Teacher Assigned to this Class and Subject?
        const assignment = await TeacherClassMap.findOne({
            teacherId,
            classId,
            subjectId
        });

        if (!assignment) {
            return res.status(403).json({
                success: false,
                message: "This teacher is not assigned to teach this subject for the selected class."
            });
        }

        // Overlap Check 1: Same Class + Same Date
        const classOverlap = await Timetable.findOne({
            classId,
            date,
            status: "SCHEDULED",
            $or: [
                { startTime: { $lt: endTime }, endTime: { $gt: startTime } }
            ]
        });

        if (classOverlap) {
            return res.status(409).json({
                success: false,
                message: "This class already has a session scheduled during this time."
            });
        }

        // Overlap Check 2: Same Teacher + Same Date
        const teacherOverlap = await Timetable.findOne({
            teacherId,
            date,
            status: "SCHEDULED",
            $or: [
                { startTime: { $lt: endTime }, endTime: { $gt: startTime } }
            ]
        });

        if (teacherOverlap) {
            return res.status(409).json({
                success: false,
                message: "This teacher is already scheduled for another session during this time."
            });
        }

        const newTimetable = await Timetable.create({
            classId,
            subjectId,
            teacherId,
            date,
            startTime,
            endTime,
            mode: mode || "OFFLINE",
            room,
            createdBy: req.user.userId
        });

        res.status(201).json({
            success: true,
            message: "Timetable entry created successfully",
            data: newTimetable
        });

    } catch (error) {
        console.error("Error in createTimetable:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

/**
 * 18. getTimetables
 * Get timetable entries with filters
 */
export const getTimetables = async (req, res) => {
    try {
        const { classId, teacherId, date } = req.query;
        const query = {};
        if (classId) query.classId = classId;
        if (teacherId) query.teacherId = teacherId;
        if (date) query.date = date;

        const timetables = await Timetable.find(query)
            .populate('classId', 'name')
            .populate('subjectId', 'name')
            .populate('teacherId', 'name')
            .sort({ date: 1, startTime: 1 });

        res.status(200).json({
            success: true,
            data: timetables
        });
    } catch (error) {
        console.error("Error in getTimetables:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

/**
 * 19. getTeachersByClassAndSubject
 * Returns teachers assigned to a specific class and subject
 */
export const getTeachersByClassAndSubject = async (req, res) => {
    try {
        const { classId, subjectId } = req.query;

        if (!classId || !subjectId) {
            return res.status(400).json({
                success: false,
                message: "classId and subjectId are required"
            });
        }

        // Find mappings in TeacherClassMap
        const mappings = await TeacherClassMap.find({
            classId: classId,
            subjectId: subjectId
        })
            .populate({
                path: 'teacherId',
                populate: { path: 'userId', select: 'name email' }
            });

        // Extract teachers from mappings
        const teachers = mappings
            .filter(m => m.teacherId && m.teacherId.userId) // Safety check
            .map(m => ({
                _id: m.teacherId._id,
                name: m.teacherId.userId.name,
                email: m.teacherId.userId.email
            }));

        res.status(200).json({
            success: true,
            data: teachers
        });

    } catch (error) {
        console.error("Error in getTeachersByClassAndSubject:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

/**
 * 20. getParents
 * Return all parents with children details
 */
export const getParents = async (req, res) => {
    try {
        const parents = await Parent.find()
            .populate('userId', 'email isActive')
            .populate({
                path: 'studentIds',
                select: 'name studentId classId',
                populate: { path: 'classId', select: 'name' }
            });

        const mappedData = parents.map(parent => ({
            id: parent._id,
            parentId: parent._id, // Mapping for frontend consistency
            name: parent.name,
            email: parent.userId?.email || "N/A",
            phone: parent.phone,
            children: (parent.studentIds || []).map(child => ({
                studentId: child.studentId,
                name: child.name,
                class: child.classId?.name || "N/A"
            })),
            isProfileComplete: !!parent.phone,
            address: parent.address || "Not Provided",
            dateJoine: parent.createdAt
        }));

        res.status(200).json({
            success: true,
            totalParents: mappedData.length,
            parents: mappedData
        });
    } catch (error) {
        console.error("Error in getParents:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};
