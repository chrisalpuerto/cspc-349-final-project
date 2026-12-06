const jwt = require("jsonwebtoken");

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

    const token = authorization.slice("Bearer ".length);

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        if (!payload.userId) {
            return res.status(401).json({
                error: "Invalid or expired token"
            });
        }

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
