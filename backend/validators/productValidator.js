const { body } = require('express-validator');

exports.productValidation = [

    body('name')
        .trim()
        .notEmpty()
        .withMessage('Product name is required'),

    body('description')
        .notEmpty()
        .withMessage('Description is required'),

    body('brand')
        .notEmpty()
        .withMessage('Brand is required'),

    body('price')
        .isFloat({ min: 0 })
        .withMessage('Price must be greater than 0'),

    body('countInStock')
        .isInt({ min: 0 })
        .withMessage('Stock cannot be negative'),

    body('category')
        .isMongoId()
        .withMessage('Invalid Category ID')
];