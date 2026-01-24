
/**
 * GET /api/admin/auth/session
 * Check Admin Session
 */
export const getSession = async (req, res) => {
    try {
        if (req.session && req.session.role === 'ADMIN' && req.session.userId) {

            // Return session data directly (since we store isSuperAdmin in session now)
            // Or fetch fresh? Fetching fresh is safer for permissions updates
            // But for simple UI logic, session data is fine if kept in sync.
            // Let's fetch fresh for robustness.
            const Admin = (await import('../models/admin.model.js')).default;
            const admin = await Admin.findOne({ userId: req.session.userId });

            if (!admin) {
                return res.status(200).json({
                    success: false,
                    isAuthenticated: false
                });
            }

            return res.status(200).json({
                success: true,
                isAuthenticated: true,
                admin: {
                    id: admin._id,
                    userId: admin.userId,
                    name: admin.name,
                    email: admin.email,
                    role: 'ADMIN',
                    isSuperAdmin: admin.isSuperAdmin
                }
            });
        }

        res.status(200).json({
            success: false,
            isAuthenticated: false
        });
    } catch (error) {
        console.error("Admin Session Error:", error);
        res.status(500).json({ success: false, message: "Error checking session" });
    }
};
