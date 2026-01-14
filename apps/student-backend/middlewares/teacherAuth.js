/**
 * Middleware to require teacher authentication via session.
 */
export const requireTeacherAuth = (req, res, next) => {
    if (req.session && req.session.userId && req.session.role === 'TEACHER') {
        req.user = { userId: req.session.userId };
        return next();
    }

    res.status(401).json({
        success: false,
        message: "Unauthorized. Please log in as a teacher."
    });
};
