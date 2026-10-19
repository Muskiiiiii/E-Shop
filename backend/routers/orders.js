const mongoose = require('mongoose');
const {OrderItem} = require('../models/order-item');
const {Order} = require('../models/order');
const express = require('express');
const router = express.Router();
const isAdmin = require('../helpers/isAdmin');

const validate = require('../middleware/validate');
const { orderValidation } = require('../validators/orderValidator');

// A logged-in user is allowed to act on their own record; admins can act on any record.
function isSelfOrAdmin(req, res, next) {
    if (req.auth && (req.auth.isAdmin || req.auth.userId === req.params.userid)) {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: 'Access denied.'
    });
}

async function callProductService(req, path, items) {
    const baseUrl = process.env.PRODUCT_SERVICE_URL || 'http://localhost:5002';
    const response = await fetch(`${baseUrl}${process.env.API_URL}/products/internal/${path}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: req.get('authorization') || '',
            'x-service-token': process.env.SERVICE_AUTH_TOKEN || process.env.secret
        },
        body: JSON.stringify({ items })
    });

    const result = await response.json();

    if (!response.ok) {
        const error = new Error(result.message || 'Product service request failed');
        error.status = response.status;
        throw error;
    }

    return result;
}

//protecting only the admin routes with isAdmin middleware so that only admin can access these routes
router.get('/', isAdmin, async (req, res) => {

    try {

        const orderList = await Order.find()
            .populate('user', 'name email')
            .populate({
                path: 'orderItems',
                populate: {
                    path: 'product',
                    select: 'name price image'
                }
            });

        res.status(200).json({
            success: true,
            orders: orderList
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
});

router.post('/', orderValidation, validate, async (req, res) => {

    try {

        // Merge duplicate lines for the same product (e.g. the same product
        // appearing twice in the cart payload). Previously each line was
        // checked against stock independently, so two lines for 6 units
        // each could both pass a "countInStock >= 6" check on a product
        // with only 8 in stock, driving stock negative.
        const combinedQuantities = new Map();

        for (const item of req.body.orderItems) {
            const current = combinedQuantities.get(item.product) || 0;
            combinedQuantities.set(item.product, current + item.quantity);
        }

        const stockItems = [...combinedQuantities.entries()].map(([productId, quantity]) => ({
            productId,
            quantity
        }));

        const reservation = await callProductService(req, 'reserve-stock', stockItems);
        const productsById = new Map(
            reservation.products.map(product => [product.id, product])
        );

        try {

            const orderItemsIdsResolved = await Promise.all(
                [...combinedQuantities.entries()].map(async ([productId, quantity]) => {

                    let newOrderItem = new OrderItem({
                        quantity,
                        product: productId
                    });

                    newOrderItem = await newOrderItem.save();

                    return newOrderItem._id;
                })
            );

            const totalPrice = [...combinedQuantities.entries()].reduce(
                (sum, [productId, quantity]) => {
                    const product = productsById.get(productId);
                    return sum + (product.price * quantity);
                },
                0
            );

            let order = new Order({
                orderItems: orderItemsIdsResolved,
                shippingAddress1: req.body.shippingAddress1,
                shippingAddress2: req.body.shippingAddress2,
                city: req.body.city,
                zip: req.body.zip,
                country: req.body.country,
                phone: req.body.phone,
                // status and user are never taken from the client. A new
                // order always starts "Pending", and its owner is always the
                // authenticated caller - previously req.body.user let anyone
                // place an order under someone else's account.
                status: 'Pending',
                user: req.auth.userId,
                totalPrice
            });

            order = await order.save();

            return res.status(201).json({
                success: true,
                order
            });

        } catch (innerError) {

            // Order/order-item creation failed after stock was already
            // reserved - give the stock back so it isn't stuck as unavailable.
            await callProductService(req, 'restore-stock', stockItems);
            throw innerError;
        }

    } catch (error) {

        if (error.status) {
            return res.status(error.status).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            error: error.message
        });

    }
});


// for updation of status
router.put(`/:id`, isAdmin, async (req, res) => {

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid Order ID'
        });
    }

    try {

        const order = await Order.findByIdAndUpdate(
            req.params.id, {
                status: req.body.status
            }, { new: true }
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        return res.status(200).json({
            success: true,
            order
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            error: error.message
        });

    }
});

router.delete('/:id', isAdmin, async (req, res) => {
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
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});


//now we will get the total sales of the orders by using the aggregate function of mongoose
router.get('/get/totalsales', isAdmin, async (req, res) => {

    try {

        const totalSales = await Order.aggregate([
            {
                $group: {
                    _id: null,
                    totalsales: { $sum: '$totalPrice' }
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            totalsales: totalSales.length ? totalSales[0].totalsales : 0
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
});

//for the counting of the total number of orders
router.get(`/get/count`, isAdmin, async (req, res) => {
    try {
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

// Current logged-in user's own orders - identity comes from the JWT,
// never from a client-supplied id.
router.get('/me', async (req, res) => {
    try {
        const userOrderList = await Order.find({ user: req.auth.userId })
            .populate({
                path: 'orderItems',
                populate: {
                    path: 'product',
                    select: 'name price image'
                }
            })
            .sort({ dateOrdered: -1 });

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

// Kept for backward compatibility, but now only the order's own user or an
// admin may fetch it - previously this leaked any customer's full order
// history to any other logged-in customer who guessed/knew their user id.
router.get(`/get/userorders/:userid`, isSelfOrAdmin, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.userid)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid User ID'
            });
        }

        const userOrderList = await Order.find({ user: req.params.userid }).populate({
            path: 'orderItems',
            populate: {
                path: 'product',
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
