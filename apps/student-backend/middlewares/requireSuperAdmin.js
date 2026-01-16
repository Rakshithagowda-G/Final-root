
/**
 * Middleware to require Super Admin privileges
 */
export default function requireSuperAdmin(req, res, next) {
    // Ensure the user is an admin first (should be used after requireAdminAuth usually, 
    // or we check session here again)

    // Check if session has isSuperAdmin flag (set during login)
    if (req.session && req.session.role === 'ADMIN' && req.session.isSuperAdmin === true) {
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "Access forbidden. Super Admin privileges required."
    });
}
