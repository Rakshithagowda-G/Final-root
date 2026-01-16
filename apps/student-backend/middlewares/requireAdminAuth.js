
/**
 * Middleware to require Admin authentication
 */
export default function requireAdminAuth(req, res, next) {
    if (req.session && req.session.userId && req.session.role === 'ADMIN') {
        req.user = {
            userId: req.session.userId,
            role: req.session.role,
            adminId: req.session.adminId,
            isSuperAdmin: req.session.isSuperAdmin
        };
        return next();
    }

    return res.status(401).json({
        success: false,
        message: "Access denied. Admin resources only."
    });
}
