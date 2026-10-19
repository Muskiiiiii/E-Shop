const cors = require('cors');
const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const morgan = require('morgan');
const mongoose = require('mongoose'); //mongoose is used to connect to mongodb database
const rateLimit = require('express-rate-limit');
require('dotenv/config');

// ---- Fail fast if required configuration is missing ----
// Previously a missing secret/connection string/Razorpay key would only
// surface later as a confusing runtime error on the first request that
// needed it.
const REQUIRED_ENV_VARS = [
    'API_URL',
    'secret',
    'CONNECTION_STRING',
    'RAZORPAY_KEY_ID',
    'RAZORPAY_KEY_SECRET'
];

const missingEnvVars = REQUIRED_ENV_VARS.filter(name => !process.env[name]);

if (missingEnvVars.length > 0) {
    console.error(
        `Missing required environment variable(s): ${missingEnvVars.join(', ')}. ` +
        `Check your .env file against .env.example.`
    );
    process.exit(1);
}

const API = process.env.API_URL;
const authjwt = require('./helpers/jwt');
const errorHandler = require('./helpers/error-handler');
const paymentsRoutes = require('./routers/payments');

// CORS is restricted to explicitly allowed origins instead of `cors()`
// (which reflects and allows every origin). Configure ALLOWED_ORIGINS as a
// comma-separated list in .env, e.g. ALLOWED_ORIGINS=http://localhost:5173
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

const corsOptions = {
    origin: function (origin, callback) {
        // Allow non-browser tools (curl/Postman/server-to-server) which send no Origin header
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
    }
};

//middleware
app.use(cors(corsOptions));
app.use(bodyParser.json({ limit: '1mb' })); // capped so oversized payloads can't be used to exhaust memory
app.use(morgan('tiny'));
app.use('/public/uploads', express.static(__dirname + '/public/uploads')); //to make the uploads folder public

// Basic brute-force protection on the auth endpoints. Login/register were
// previously callable an unlimited number of times per second, allowing
// password-guessing and account-enumeration at any speed.
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many attempts. Please try again later.'
    }
});

app.use(`${API}/users/login`, authLimiter);
app.use(`${API}/users`, authLimiter); // also covers POST /users (registration)

//Routers
const productsRouter = require('./routers/products');
const categoriesRouter = require('./routers/categories');

const usersRoutes = require('./routers/users');
const ordersRoutes = require('./routers/orders');

app.use(authjwt());

app.use(`${API}/users`, usersRoutes);
app.use(`${API}/products`, productsRouter);
app.use(`${API}/categories`, categoriesRouter);
app.use(`${API}/payments`, paymentsRoutes);
//So this line is like:
//"All /api/v1/users related requests go to users.js file"
app.use(`${API}/orders`, ordersRoutes);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

// Connect to the database FIRST, then start accepting requests. Previously
// app.listen() ran unconditionally, so the server would happily accept and
// fail every request if Mongo wasn't reachable yet or failed to connect.
mongoose.connect(process.env.CONNECTION_STRING)
    .then(() => {
        console.log('Database Connection is ready...');

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Failed to connect to the database:', err.message);
        process.exit(1);
    });
