require('dotenv/config');

const createServiceApp = require('./shared/create-service-app');
const startService = require('./shared/start-service');
const productsRouter = require('../routers/products');
const categoriesRouter = require('../routers/categories');

const app = createServiceApp({
    routers: [
        { path: '/products', router: productsRouter },
        { path: '/categories', router: categoriesRouter }
    ]
});

startService({
    name: 'product-service',
    port: Number(process.env.PRODUCT_SERVICE_PORT) || 5002,
    app
});
