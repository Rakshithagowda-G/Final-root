/**
 * Middleware to require student authentication via session.
 */
export const requireStudentAuth = (req, res, next) => {
    if (req.session && req.session.userId && req.session.role === 'STUDENT') {
        req.user = { userId: req.session.userId };
        return next();
    }

    res.status(401).json({
        success: false,
        message: "Unauthorized. Please log in as a student."
    });
};
