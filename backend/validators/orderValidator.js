const { body } = require('express-validator');

exports.orderValidation = [

    body('orderItems')
        .isArray({ min: 1 })
        .withMessage('Order must contain at least one item'),

    // Validate every line item individually - previously only the array
    // shape was checked, so a bad product id or a zero/negative/non-integer
    // quantity would slip through to stock math.
    body('orderItems.*.product')
        .isMongoId()
        .withMessage('Each order item must reference a valid product'),

    body('orderItems.*.quantity')
        .isInt({ min: 1 })
        .withMessage('Each order item quantity must be a positive integer'),

    body('shippingAddress1')
        .trim()
        .notEmpty()
        .withMessage('Shipping Address is required'),

    body('city')
        .trim()
        .notEmpty()
        .withMessage('City is required'),

    body('country')
        .trim()
        .notEmpty()
        .withMessage('Country is required'),

    body('phone')
        .trim()
        .notEmpty()
        .withMessage('Phone number is required')
        .isLength({ min: 10 })
        .withMessage('Phone number must be at least 10 digits')

    // NOTE: "user" and "status" are intentionally NOT accepted from the
    // request body any more. The order's owner is always taken from the
    // authenticated JWT (req.auth.userId), and a newly created order always
    // starts as "Pending" - both are set server-side in routers/orders.js.
    // Trusting a client-supplied user id let anyone create orders under any
    // other customer's account.
];
