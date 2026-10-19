const cors = require('cors');
const express = require('express');
const bodyParser = require('body-parser');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const authjwt = require('../../helpers/jwt');
const errorHandler = require('../../helpers/error-handler');

function createServiceApp({ routers, protectAuthRoutes = false, checkUserRevocation = false }) {
    const app = express();
    const api = process.env.API_URL;

    const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
        .split(',')
        .map(origin => origin.trim())
        .filter(Boolean);

    app.use(cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error('Not allowed by CORS'));
        }
    }));
    app.use(bodyParser.json({ limit: '1mb' }));
    app.use(morgan('tiny'));
    app.use('/public/uploads', express.static('public/uploads'));

    if (protectAuthRoutes) {
        const authLimiter = rateLimit({
            windowMs: 15 * 60 * 1000,
            max: 20,
            standardHeaders: true,
            legacyHeaders: false,
            message: {
                success: false,
                message: 'Too many attempts. Please try again later.'
            }
        });

        app.use(`${api}/users/login`, authLimiter);
        app.use(`${api}/users`, authLimiter);
    }

    app.use(authjwt({ checkUserRevocation }));

    routers.forEach(({ path, router }) => {
        app.use(`${api}${path}`, router);
    });

    app.use(errorHandler);
    return app;
}

module.exports = createServiceApp;
