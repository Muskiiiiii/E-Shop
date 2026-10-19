const express = require('express');
const Razorpay = require('razorpay');
const { Order } = require('../models/order');
const crypto = require('crypto');

const router = express.Router();

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Both routes below require a valid JWT (they are no longer excluded in
// helpers/jwt.js). Previously anyone, logged in or not, could create a
// Razorpay order or attempt to "verify" a payment for ANY order id in the
// system just by guessing/enumerating Mongo ids.

router.post('/create-order', async (req, res) => {

    try {

        const order = await Order.findById(
            req.body.orderId
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Only the order's own owner (or an admin) may start a payment for it.
        if (
            order.user.toString() !== req.auth.userId &&
            !req.auth.isAdmin
        ) {
            return res.status(403).json({
                success: false,
                message: 'Access denied.'
            });
        }

        if (order.paymentStatus === 'Paid') {
            return res.status(400).json({
                success: false,
                message: 'Order is already paid'
            });
        }

        const options = {
            amount: Math.round(order.totalPrice * 100),
            currency: 'INR',
            receipt: `receipt_${order.id}`
        };

        const razorpayOrder =
            await razorpay.orders.create(options);

        order.razorpayOrderId =
            razorpayOrder.id;

        await order.save();

        return res.status(200).json({
            success: true,
            razorpayOrderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            error: error.message
        });

    }
});

router.post('/verify', async (req, res) => {

    try {

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: 'Missing payment verification fields'
            });
        }

        const generatedSignature =
            crypto
                .createHmac(
                    'sha256',
                    process.env.RAZORPAY_KEY_SECRET
                )
                .update(
                    razorpay_order_id +
                    "|" +
                    razorpay_payment_id
                )
                .digest('hex');

        const signatureIsValid =
            generatedSignature.length === razorpay_signature.length &&
            crypto.timingSafeEqual(
                Buffer.from(generatedSignature),
                Buffer.from(razorpay_signature)
            );

        if (!signatureIsValid) {

            return res.status(400).json({
                success: false,
                message: 'Invalid payment signature'
            });
        }

        const order =
            await Order.findOne({
                razorpayOrderId:
                    razorpay_order_id
            });

        if (!order) {

            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Only the order's own owner (or an admin) may verify payment for it.
        if (
            order.user.toString() !== req.auth.userId &&
            !req.auth.isAdmin
        ) {
            return res.status(403).json({
                success: false,
                message: 'Access denied.'
            });
        }

        order.paymentStatus = 'Paid';
        order.status = "Processing";

        order.paymentId =
            razorpay_payment_id;

        await order.save();

        return res.status(200).json({
            success: true,
            message:
                'Payment verified successfully'
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
