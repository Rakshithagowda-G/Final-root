import User from '../models/User.js';
import Parent from '../models/parent.model.js';
import bcrypt from 'bcryptjs';

/**
 * POST /api/parent/auth/login
 */
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        // 1. Find User
        const user = await User.findOne({ email }).select('+passwordHash');
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials."
            });
        }

        // 2. Verify Password
        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials."
            });
        }

        // 3. Verify Role
        if (user.role !== 'PARENT') {
            return res.status(403).json({
                success: false,
                message: "Access denied. Not a valid parent account."
            });
        }

        // 4. Find Parent Profile
        const parentProfile = await Parent.findOne({ userId: user._id });
        if (!parentProfile) {
            return res.status(403).json({
                success: false,
                message: "Parent profile not found."
            });
        }

        // 5. Set Session
        req.session.userId = user._id;
        req.session.role = 'PARENT';
        req.session.parentId = parentProfile._id;

        // Update login time
        User.updateOne({ _id: user._id }, { lastLoginAt: new Date() }).exec();

        res.status(200).json({
            success: true,
            role: 'PARENT',
            parent: {
                id: parentProfile._id,
                userId: user._id,
                name: parentProfile.name,
                email: user.email,
                studentIds: parentProfile.studentIds
            },
            message: "Parent login successful"
        });

    } catch (error) {
        console.error("Parent Login Error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

/**
 * POST /api/parent/auth/logout
 */
export const logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Could not log out." });
        }
        res.clearCookie('parent.sid', {
            path: '/',
            httpOnly: true,
            sameSite: 'lax',
            secure: false
        });
        res.status(200).json({ success: true, message: "Logged out successfully" });
    });
};

/**
 * GET /api/parent/auth/session
 */
export const getSession = async (req, res) => {
    try {
        if (req.session && req.session.role === 'PARENT' && req.session.userId) {
            const Parent = (await import('../models/parent.model.js')).default;
            const parent = await Parent.findOne({ userId: req.session.userId });

            if (!parent) {
                return res.json({ success: false, isAuthenticated: false });
            }

            return res.json({
                success: true,
                isAuthenticated: true,
                parent: {
                    id: parent._id,
                    name: parent.name,
                    role: 'PARENT',
                    studentIds: parent.studentIds
                }
            });
        }
        res.json({ success: false, isAuthenticated: false });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error checking session" });
    }
};
