require('dotenv/config');

const createServiceApp = require('./shared/create-service-app');
const startService = require('./shared/start-service');
const usersRouter = require('../routers/users');

const app = createServiceApp({
    routers: [{ path: '/users', router: usersRouter }],
    protectAuthRoutes: true,
    checkUserRevocation: true
});

startService({
    name: 'user-service',
    port: Number(process.env.USER_SERVICE_PORT) || 5001,
    app
});
