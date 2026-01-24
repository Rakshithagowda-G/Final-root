import Chat from '../models/chat.model.js';
import Message from '../models/message.model.js';
import User from '../models/User.js';
import Student from '../models/student.model.js';
import Teacher from '../models/teacher.model.js';
import Parent from '../models/parent.model.js';
import TeacherClassMap from '../models/teacherClassMap.model.js';
import Admin from '../models/admin.model.js';

const canCommunicate = (role1, role2) => {
    return true; // Allowing all communication for discovery phase as requested
};

export const startChat = async (req, res) => {
    try {
        const { receiverId } = req.body;
        const senderId = req.session.userId;

        if (!senderId) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }

        if (senderId === receiverId) {
            return res.status(400).json({ success: false, message: 'Cannot chat with yourself' });
        }

        const receiver = await User.findById(receiverId);
        const sender = await User.findById(senderId);

        if (!receiver) {
            return res.status(404).json({ success: false, message: 'Receiver not found' });
        }

        if (!canCommunicate(sender.role, receiver.role)) {
            return res.status(403).json({ success: false, message: 'Communication not allowed between these roles' });
        }

        let chat = await Chat.findOne({
            participants: { $all: [senderId, receiverId] }
        });

        if (!chat) {
            chat = await Chat.create({
                participants: [senderId, receiverId]
            });
        }

        chat = await Chat.findById(chat._id).populate('participants', 'name email role');

        res.status(200).json({ success: true, data: chat });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getChats = async (req, res) => {
    try {
        const userId = req.session.userId;

        const chats = await Chat.find({
            participants: userId,
            deletedBy: { $ne: userId }
        })
            .populate('participants', 'name email role')
            .sort({ lastMessageAt: -1 });

        // Calculate unread counts for each chat
        const chatsWithUnread = await Promise.all(chats.map(async (chat) => {
            const unreadCount = await Message.countDocuments({
                chatId: chat._id,
                receiverId: userId,
                read: false
            });
            return {
                ...chat.toObject(),
                unreadCount
            };
        }));

        res.status(200).json({ success: true, data: chatsWithUnread });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getMessages = async (req, res) => {
    try {
        const { chatId } = req.params;
        const userId = req.session.userId;

        const chat = await Chat.findById(chatId);
        if (!chat || !chat.participants.includes(userId)) {
            return res.status(403).json({ success: false, message: 'Unauthorized access to chat' });
        }

        const messages = await Message.find({ chatId }).sort({ createdAt: 1 });

        // Mark messages as read
        await Message.updateMany(
            { chatId, receiverId: userId, read: false },
            { $set: { read: true } }
        );

        res.status(200).json({ success: true, data: messages });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const sendMessage = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { message } = req.body;
        const senderId = req.session.userId;

        const chat = await Chat.findById(chatId);
        if (!chat || !chat.participants.includes(senderId)) {
            return res.status(403).json({ success: false, message: 'Unauthorized access to chat' });
        }

        const receiverId = chat.participants.find(id => id.toString() !== senderId.toString());

        const newMessage = await Message.create({
            chatId,
            senderId,
            receiverId,
            message
        });

        chat.lastMessage = message;
        chat.lastMessageAt = Date.now();
        await chat.save();

        res.status(201).json({ success: true, data: newMessage });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const deleteChat = async (req, res) => {
    try {
        const { chatId } = req.params;
        const userId = req.session.userId;

        const chat = await Chat.findById(chatId);
        if (!chat) {
            return res.status(404).json({ success: false, message: 'Chat not found' });
        }

        if (!chat.participants.includes(userId)) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        // Add user to deletedBy if not already there
        if (!chat.deletedBy.includes(userId)) {
            chat.deletedBy.push(userId);
            await chat.save();
        }

        res.status(200).json({ success: true, message: 'Chat deleted locally' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const clearChatMessages = async (req, res) => {
    try {
        const { chatId } = req.params;
        const userId = req.session.userId;

        const chat = await Chat.findById(chatId);
        if (!chat || !chat.participants.includes(userId)) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        // Delete all messages for this chat
        await Message.deleteMany({ chatId });

        // Reset last message in chat
        chat.lastMessage = "";
        await chat.save();

        res.status(200).json({ success: true, message: 'Chat cleared successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getChatUsers = async (req, res) => {
    try {
        const userId = req.session?.userId;
        const role = req.session?.role;

        console.log("CHAT AUTH Debug:", { userId, role });

        if (!userId || !role) {
            console.log("CHAT AUTH FAILED: No session data");
            return res.status(401).json({ message: "Unauthorized" });
        }

        let allowedUsers = [];

        if (role === 'ADMIN') {
            // Admin can see All Teachers, All Students, All Parents
            const teachers = await Teacher.find({ isActive: true }, "userId name email");
            const students = await Student.find({}, "userId name email");
            const parents = await Parent.find({}, "userId name email");

            allowedUsers = [
                ...teachers.map(u => ({ ...u.toObject(), _id: u.userId, role: "Teacher" })),
                ...students.map(u => ({ ...u.toObject(), _id: u.userId, role: "Student" })),
                ...parents.map(u => ({ ...u.toObject(), _id: u.userId, role: "Parent" }))
            ];
        } else if (role === 'TEACHER') {
            // Teacher finds their specific students and parents
            const teacher = await Teacher.findOne({ userId });
            if (teacher) {
                const classMaps = await TeacherClassMap.find({ teacherId: teacher._id });
                const classIds = classMaps.map(m => m.classId);

                const students = await Student.find({ classId: { $in: classIds } }, "userId name email");
                const studentInternalIds = students.map(s => s._id);
                const parents = await Parent.find({ studentIds: { $in: studentInternalIds } }, "userId name email");
                const admins = await Admin.find({}, "userId name email");

                allowedUsers = [
                    ...students.map(u => ({ ...u.toObject(), _id: u.userId, role: "Student" })),
                    ...parents.map(u => ({ ...u.toObject(), _id: u.userId, role: "Parent" })),
                    ...admins.map(u => ({ ...u.toObject(), _id: u.userId, role: "Admin" }))
                ];
            }
        } else if (role === 'STUDENT') {
            // Student finds their assigned teachers
            const student = await Student.findOne({ userId });
            if (student) {
                const classMaps = await TeacherClassMap.find({ classId: student.classId });
                const teacherInternalIds = classMaps.map(m => m.teacherId);
                const teachers = await Teacher.find({ _id: { $in: teacherInternalIds }, isActive: true }, "userId name email");
                const admins = await Admin.find({}, "userId name email");

                allowedUsers = [
                    ...teachers.map(u => ({ ...u.toObject(), _id: u.userId, role: "Teacher" })),
                    ...admins.map(u => ({ ...u.toObject(), _id: u.userId, role: "Admin" }))
                ];
            }
        } else if (role === 'PARENT') {
            // Parent finds their child's teachers
            const parent = await Parent.findOne({ userId });
            if (parent) {
                const students = await Student.find({ _id: { $in: parent.studentIds } });
                const classIds = students.map(s => s.classId);
                const classMaps = await TeacherClassMap.find({ classId: { $in: classIds } });
                const teacherInternalIds = classMaps.map(m => m.teacherId);
                const teachers = await Teacher.find({ _id: { $in: teacherInternalIds }, isActive: true }, "userId name email");
                const admins = await Admin.find({}, "userId name email");

                allowedUsers = [
                    ...teachers.map(u => ({ ...u.toObject(), _id: u.userId, role: "Teacher" })),
                    ...admins.map(u => ({ ...u.toObject(), _id: u.userId, role: "Admin" }))
                ];
            }
        }

        // REMOVE CURRENT USER AND NORMALIZE
        const finalUsers = allowedUsers
            .filter(u => u._id && u._id.toString() !== userId.toString())
            .map(u => ({
                _id: u._id,
                name: u.name,
                role: u.role,
                email: u.email
            }));

        console.log("CHAT ROLE:", role);
        console.log("ALLOWED USERS COUNT:", finalUsers.length);

        // Return array directly as requested
        res.status(200).json(finalUsers);
    } catch (error) {
        console.error("Discovery Error:", error);
        res.status(500).json({ message: error.message });
    }
};
