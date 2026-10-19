const { body } = require('express-validator');

exports.categoryValidation = [

    body('name')
        .trim()
        .notEmpty()
        .withMessage('Category name is required'),

    body('icon')
        .optional()
        .isString()
        .withMessage('Icon must be a string'),

    body('color')
        .optional()
        .isString()
        .withMessage('Color must be a string')
];