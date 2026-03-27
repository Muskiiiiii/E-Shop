const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const morgan = require('morgan');
const mongoose = require('mongoose'); //mongoose is used to connect to mongodb database 
require('dotenv/config');
const API = process.env.API_URL;
const authjwt = require('./helpers/jwt');
const errorHandler = require('./helpers/error-handler');

// app.use(cors());//To allow cross-origin requests
// app.options('*', cors());//To allow pre-flight requests

//middleware
app.use(bodyParser.json());
app.use(morgan('tiny'));
app.use('/public/uploads', express.static(__dirname + '/public/uploads')); //to make the uploads folder public
app.use(errorHandler);

//Routers
const productsRouter = require('./routers/products');
const categoriesRouter = require('./routers/categories');

const usersRoutes = require('./routers/users');
const ordersRoutes = require('./routers/orders');

app.use(`${API}/users`, usersRoutes);
app.use(`${API}/products`, productsRouter);
app.use(`${API}/categories`, categoriesRouter);
app.use(authjwt());
//So this line is like:
//"All /api/v1/users related requests go to users.js file"
"All /api/v1/users related requests go to users.js file"
app.use(`${API}/orders`, ordersRoutes);


mongoose.connect(process.env.CONNECTION_STRING)
.then(() => {
    console.log('Database Connection is ready...');
})  
.catch((err) => {
    console.log(err);
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
