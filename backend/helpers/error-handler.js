function errorHandler(err, req, res, next) {

    // JWT Authentication / Authorization Error
    if (err.name === 'UnauthorizedError') {

        return res.status(401).json({
            success: false,
            message: 'The user is not authorized'
        });
    }

    // Mongoose Validation Error
    if (err.name === 'ValidationError') {

        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    // Mongo duplicate key error (e.g. unique email)
    if (err.code === 11000) {

        return res.status(400).json({
            success: false,
            message: 'A record with this value already exists'
        });
    }

    // Always log the full error server-side for debugging.
    console.error(err);

    // In production, never leak internal error details (stack traces,
    // driver messages, file paths, etc.) to the client - previously every
    // uncaught error returned err.message straight to the caller.
    const message =
        process.env.NODE_ENV === 'production'
            ? 'Internal Server Error'
            : (err.message || 'Internal Server Error');

    return res.status(500).json({
        success: false,
        message
    });
}

module.exports = errorHandler;
