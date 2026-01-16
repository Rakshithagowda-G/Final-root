
/**
 * Middleware to require parent authentication via session.
 */
export default function requireParentAuth(req, res, next) {
    if (req.session && req.session.userId && req.session.role === 'PARENT') {
        req.user = {
            userId: req.session.userId,
            role: 'PARENT',
            parentId: req.session.parentId // We will append this during login
        };
        return next();
    }

    return res.status(401).json({
        success: false,
        message: "Unauthorized. Please log in as a parent."
    });
}
