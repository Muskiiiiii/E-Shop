const mongoose = require('mongoose');
const {OrderItem} = require('../models/order-item');
const {Order} = require('../models/order');
const express = require('express');
const router = express.Router();    

router.get(`/`, async (req, res) => {
    const orderList = await Order.find();   
    if(!orderList) {
        res.status(500).json({success : false});
    }   
    res.send(orderList);
});

router.post(`/`, async (req, res) => {
    //here by loop through req.body.orderItems we are creating multiple order items first
    const orderItemsIds = Promise.all(req.body.orderItems.map( async orderItem => {
        //for each loop iteration create a new order item
        let newOrderItem = new OrderItem({
            quantity: orderItem.quantity,
            product: orderItem.product
        });
        // save the new order item
        newOrderItem = await newOrderItem.save();
        return newOrderItem._id;// id is returned here to be stored in orderItemsIds array 
    }));

    const orderItemsIdsResolved = await orderItemsIds;

    //calculating the total price of the order by using the order items ids and their quantity and product price
    const totalPrices = await Promise.all(orderItemsIdsResolved.map( async (orderItemId) => {
        const orderItem = await OrderItem.findById(orderItemId).populate('product', 'price');
        const totalPrice = orderItem.product.price * orderItem.quantity;
        return totalPrice;
    }));

    const totalPrice = totalPrices.reduce((acc, val) => acc + val, 0); // reduce is used to sum up all the total prices of the order items to get the total price of the order

    // now create the actual order
    let order = new Order({
        orderItems: orderItemsIdsResolved,
        shippingAddress1: req.body.shippingAddress1,
        shippingAddress2: req.body.shippingAddress2,
        city: req.body.city,
        zip: req.body.zip,
        country: req.body.country,
        phone: req.body.phone,
        status: req.body.status,
        user: req.body.user,
        dateOrdered: req.body.dateOrdered,
        totalPrice: totalPrice
    });
    order = await order.save();

    if(!order)
    return res.status(404).send('the order cannot be created!');

    res.send(order);
});


// for updation of status
router.put(`/:id`, async (req, res) => {
    const order = await Order.findByIdAndUpdate(
        req.params.id,{
            status : req.body.status
        },{ new: true }
    );
    if(!order)
    return res.status(404).send('the order cannot be created!');
    res.send(order);
});

router.delete('/:id', async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid Order ID'
        });
    }

    try {
        const order = await Order.findByIdAndDelete(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Order deleted successfully'
        });

    } catch (error) {
        console.error('DELETE ORDER ERROR 👉', error);

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});


//now we will get the total sales of the orders by using the aggregate function of mongoose
router.get('/get/totalsales', async (req, res) => {
    //aggregate function is used to perform the aggregation operations on the collection and it takes an array of stages as an argument
    const totalSales = await Order.aggregate([
        {   $group: {
            _id: null,
            totalsales: { $sum: '$totalPrice' }   
        }}
    ]);

    if (!totalSales) {
        return res.status(400).json({
            success: false,
            message: 'Failed to calculate total sales'
        });
    }

    res.status(200).json({
        success: true,
        totalsales: totalSales[0].totalsales
    });
});

//for the counting of the total number of orders
router.get(`/get/count`, async (req, res) => {
    try {
        //count document is used to count the number of documents in the collection
        const orderCount = await Order.countDocuments();

        res.status(200).json({
            success: true,
            orderCount
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// for getting the orders of a specific user by using the user id
router.get(`/get/userorders/:userid`, async (req, res) => {
    try {
        //find method is used to find the orders of a specific user by using the user id 
        // and populate is used to populate the order items and their product details
        const userOrderList = await Order.find({user: req.params.userid}).populate({ 
            path: 'orderItems',//path is used to specify the field that we want to populate and in this case we want to populate the orderItems field of the order collection which is an array of order item ids and we want to get the details of the order items and their product details
            populate: {
                path: 'product',  // here we are populating the product details of the order items and we are selecting only the name and price of the product to be returned in the response
                select: 'name price'
            }
        });

        res.status(200).json({
            success: true,
            userOrderList
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;