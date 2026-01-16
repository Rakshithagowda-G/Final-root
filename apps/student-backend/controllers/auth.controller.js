import User from '../models/User.js';
import bcrypt from 'bcryptjs';

/**
 * POST /api/auth/login
 * Generic Login using Session-based Authentication
 * Supports STUDENT, TEACHER, and ADMIN roles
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

        // 1. Find user by email
        const user = await User.findOne({ email }).select('+passwordHash');
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials."
            });
        }

        // 2. Compare password
        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials."
            });
        }

        // 3. Set Session
        req.session.userId = user._id;
        req.session.role = user.role;

        // 4. Update lastLoginAt (fire and forget)
        User.updateOne({ _id: user._id }, { lastLoginAt: new Date() }).exec();

        res.status(200).json({
            success: true,
            role: user.role,
            message: `${user.role.charAt(0) + user.role.slice(1).toLowerCase()} login successful`
        });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error during login."
        });
    }
};

/**
 * GET /api/auth/session
 * Check if a session exists and return user role
 */
export const getSession = async (req, res) => {
    try {
        if (req.session && req.session.userId) {
            return res.status(200).json({
                success: true,
                isAuthenticated: true,
                role: req.session.role,
                userId: req.session.userId
            });
        }
        res.status(200).json({
            success: false,
            isAuthenticated: false,
            message: "No active session"
        });
    } catch (error) {
        console.error("Session Check Error:", error);
        res.status(500).json({ success: false, message: "Error checking session" });
    }
};

export const logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error("Logout Error:", err);
            return res.status(500).json({ success: false, message: "Could not log out." });
        }

        // Clear all possible session cookies to ensure full logout
        const cookieOptions = {
            path: '/',
            httpOnly: true,
            sameSite: 'lax',
            secure: false // Set to true if using HTTPS
        };

        res.clearCookie('student.sid', cookieOptions);
        res.clearCookie('teacher.sid', cookieOptions);
        res.clearCookie('admin.sid', cookieOptions);
        res.clearCookie('parent.sid', cookieOptions);
        res.clearCookie('connect.sid', cookieOptions);

        res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });
    });
};
