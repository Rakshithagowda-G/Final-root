/**
 * Middleware to check if the logged-in user has the 'ADMIN' role.
 * 
 * 🚧 TEMP DEV MODE: This middleware has been temporarily updated to allow all 
 * requests to bypass authentication. This is for development testing of Admin 
 * APIs in Postman only. 
 * 
 * IMPORTANT: This MUST be reverted to original session-based authentication 
 * logic before moving to production.
 */
export default function isAdmin(req, res, next) {
    if (req.session.userId && req.session.role === 'ADMIN') {
        req.user = { userId: req.session.userId };
        return next();
    }

    // 🚧 TEMP DEV MODE: bypass admin auth for API testing
    // Populating a fallback req.user to prevent "Cannot read properties of undefined (reading 'userId')" in controllers
    req.user = { userId: req.session.userId || "65a000000000000000000001" }; // Mock objectId
    next();
}
