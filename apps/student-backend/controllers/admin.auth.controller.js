import User from '../models/User.js';
import Admin from '../models/admin.model.js';
import bcrypt from 'bcryptjs';

/**
 * POST /api/admin/auth/login
 * Admin Login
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

        // 3. Verify Role is ADMIN
        if (user.role !== 'ADMIN') {
            return res.status(403).json({
                success: false,
                message: "Access denied. Not an admin."
            });
        }

        // 4. Find Admin Profile (optional but good for returning name/isSuperAdmin)
        const adminProfile = await Admin.findOne({ userId: user._id });
        if (!adminProfile) {
            return res.status(403).json({
                success: false,
                message: "Admin profile not found."
            });
        }

        // 5. Set Session (Admin Session Store)
        req.session.userId = user._id;
        req.session.role = user.role;
        req.session.adminId = adminProfile._id;
        req.session.isSuperAdmin = adminProfile.isSuperAdmin;

        // Update login time
        User.updateOne({ _id: user._id }, { lastLoginAt: new Date() }).exec();

        res.status(200).json({
            success: true,
            role: 'ADMIN',
            admin: {
                id: adminProfile._id,
                userId: user._id,
                name: adminProfile.name,
                email: user.email,
                role: user.role,
                isSuperAdmin: adminProfile.isSuperAdmin
            },
            message: "Admin login successful"
        });
    } catch (error) {
        console.error("Admin Login Error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error during login."
        });
    }
};

/**
 * POST /api/admin/auth/logout
 */
export const logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Could not log out." });
        }
        res.clearCookie('admin.sid', {
            path: '/',
            httpOnly: true,
            sameSite: 'lax',
            secure: false
        });
        res.status(200).json({ success: true, message: "Logged out successfully" });
    });
};

/**
 * POST /api/admin/create-admin
 * Create a new Admin (Super Admin only)
 */
export const createAdmin = async (req, res) => {
    try {
        // Enforce Super Admin Check
        // Assuming middleware checks 'admin' role, checking 'isSuperAdmin' here
        // or rely on req.session.isSuperAdmin if set during login

        // However, if the session was just created, we should have it.
        // We will double check explicitly if needed, but for now rely on session.
        if (!req.session.isSuperAdmin) {
            // Alternatively check db just in case
            const requestorAdmin = await Admin.findOne({ userId: req.session.userId });
            if (!requestorAdmin || !requestorAdmin.isSuperAdmin) {
                return res.status(403).json({
                    success: false,
                    message: "Only Super Admin can create new admins."
                });
            }
        }

        const { name, email, password, isSuperAdmin } = req.body;

        if (!email || !password || !name) {
            return res.status(400).json({
                success: false,
                message: "Name, email, and password are required."
            });
        }

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "User with this email already exists."
            });
        }

        // Create User
        // passwordHash will be hashed by pre-save hook in User model
        const newUser = await User.create({
            name,
            email,
            passwordHash: password, // Pass plain password, model hook will hash it
            role: 'ADMIN',
            isActive: true
        });

        // Actually, let's look at `User.js` again. 
        // Line 96: `this.passwordHash = await bcrypt.hash(this.passwordHash, salt);`
        // So yes, I should provide the plain password in `passwordHash` field during creation.
        // BUT wait, `create` triggers save? Yes.
        // BUT, if I manually hash it here, I should NOT trigger the hook or I should be careful.
        // The safest way given the `User` model:
        // Pass plain password to `passwordHash`.

        // Create Admin Profile
        const newAdmin = await Admin.create({
            userId: newUser._id,
            name,
            email: newUser.email,
            isSuperAdmin: isSuperAdmin || false,
            isActive: true
        });

        res.status(201).json({
            success: true,
            message: "Admin created successfully",
            admin: {
                id: newAdmin._id,
                name: newAdmin.name,
                email: newUser.email,
                role: 'ADMIN',
                isSuperAdmin: newAdmin.isSuperAdmin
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
