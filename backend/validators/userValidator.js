// validators/userValidator.js

const { body } = require('express-validator');

exports.registerValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name is required'),

    body('email')
        .isEmail()
        .withMessage('Valid email required'),

    body('password')
        // The old 6-10 char cap actively blocked strong passphrases.
        // Allow long passwords and only enforce a sane minimum.
        .isLength({ min: 8, max: 128 })
        .withMessage('Password must be between 8 and 128 characters'),

    body('phone')
        .isLength({ min: 10 })
        .withMessage('Phone number invalid')
];