import User from '../models/User.js';
import Admin from '../models/admin.model.js';
import bcrypt from 'bcryptjs';

/**
 * POST /api/admin/admins
 * Create a new Admin (Super Admin only)
 */
export const createAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email, and password are required."
            });
        }

        // 1. Check if email exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "User with this email already exists."
            });
        }

        // 2. Create User
        // Pass plain password to be hashed by User model hook
        const newUser = await User.create({
            name,
            email,
            passwordHash: password,
            role: 'ADMIN',
            isActive: true
        });

        // 3. Create Admin Profile
        const newAdmin = await Admin.create({
            userId: newUser._id,
            name,
            email: newUser.email,
            isSuperAdmin: false, // Always false for created admins
            createdBy: req.session.adminId, // Track who created it
            isActive: true
        });

        res.status(201).json({
            success: true,
            message: "New Admin created successfully.",
            admin: {
                id: newAdmin._id,
                name: newAdmin.name,
                email: newAdmin.email,
                isSuperAdmin: newAdmin.isSuperAdmin,
                createdAt: newAdmin.createdAt
            }
        });

    } catch (error) {
        console.error("Create Admin Error:", error);
        res.status(500).json({
            success: false,
            message: "Error creating admin."
        });
    }
};

/**
 * GET /api/admin/admins
 * List all admins
 */
export const getAdmins = async (req, res) => {
    try {
        // Fetch all admins
        const admins = await Admin.find().sort({ createdAt: -1 });

        // Map to return clean structure
        const adminList = admins.map(admin => ({
            id: admin._id,
            name: admin.name,
            email: admin.email,
            isSuperAdmin: admin.isSuperAdmin,
            createdAt: admin.createdAt,
            status: admin.isActive ? 'Active' : 'Inactive'
        }));

        res.status(200).json({
            success: true,
            admins: adminList
        });

    } catch (error) {
        console.error("Get Admins Error:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching admins."
        });
    }
};
