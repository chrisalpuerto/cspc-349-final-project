// authentication middleware for protected API routes.
const jwt = require("jsonwebtoken");

// verify the bearer token and attach the authenticated user to the request.
function requireAuth(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
        return res.status(401).json({
            error: "Authentication required"
        });
    }

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({
            error: "Authentication is not configured"
        });
    }

    // remove the bearer scheme before passing the token to jsonwebtoken.
    const token = authorization.slice("Bearer ".length);

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        if (!payload.userId) {
            return res.status(401).json({
                error: "Invalid or expired token"
            });
        }

        // route handlers use this identity to scope database queries by user.
        req.user = {
            userId: payload.userId,
            username: payload.username
        };

        return next();
    } catch {
        return res.status(401).json({
            error: "Invalid or expired token"
        });
    }
}

module.exports = {
    requireAuth
};
