
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const protect = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        // Check authorization header
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AppError('Authentication required', 401);
        }

        // Extract token
        const token = authHeader.split(' ')[1];

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Attach user information to request
        req.user = {
            userId: decoded.userId
        };

        next();

    } catch (error) {
        if (error instanceof AppError) {
            return next(error);
        }

        return next(new AppError('Invalid or expired token', 401));
    }
};

module.exports = protect;
