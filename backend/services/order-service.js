require('dotenv/config');

const createServiceApp = require('./shared/create-service-app');
const startService = require('./shared/start-service');
const ordersRouter = require('../routers/orders');
const paymentsRouter = require('../routers/payments');

const app = createServiceApp({
    routers: [
        { path: '/orders', router: ordersRouter },
        { path: '/payments', router: paymentsRouter }
    ]
});

startService({
    name: 'order-service',
    port: Number(process.env.ORDER_SERVICE_PORT) || 5003,
    app,
    requiredEnvVars: ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET']
});
