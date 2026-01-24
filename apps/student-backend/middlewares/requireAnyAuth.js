/**
 * Middleware to require any valid role authentication via session.
 */
export const requireAnyAuth = (req, res, next) => {
    if (req.session && req.session.userId && ['ADMIN', 'TEACHER', 'STUDENT', 'PARENT'].includes(req.session.role)) {
        return next();
    }

    res.status(401).json({
        success: false,
        message: "Unauthorized. Please log in."
    });
};
