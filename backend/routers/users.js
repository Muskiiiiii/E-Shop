const { User } = require('../models/user');
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const validate = require('../middleware/validate');
const { registerValidation } = require('../validators/userValidator');
const { loginValidation } = require('../validators/loginValidator');
const isAdmin = require('../helpers/isAdmin');

// A logged-in user is allowed to act on their own record; admins can act on any record.
function isSelfOrAdmin(req, res, next) {
    if (req.auth && (req.auth.isAdmin || req.auth.userId === req.params.id)) {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: 'Access denied.'
    });
}

// ======================
// GET USER COUNT
// (Registered before "/:id" so "/get/count" is never swallowed by the
//  ":id" param route.)
// ======================
router.get('/get/count', isAdmin, async (req, res) => {

    try {

        const userCount = await User.countDocuments();

        return res.status(200).json({
            success: true,
            count: userCount
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            error: error.message
        });

    }
});


// ======================
// GET ALL USERS (admin only - exposes every customer's PII)
// ======================
router.get('/', isAdmin, async (req, res) => {

    try {

        const userList = await User.find()
            .select('-passwordHash');

        return res.status(200).json(userList);

    } catch (error) {

        return res.status(500).json({
            success: false,
            error: error.message
        });

    }
});


// ======================
// REGISTER USER
// ======================
router.post('/', registerValidation, validate, async (req, res) => {

        try {

            const existingUser = await User.findOne({
                email: req.body.email.toLowerCase().trim()
            });

            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already exists'
                });
            }

            const passwordHash = await bcrypt.hash(req.body.password, 10);

            let user = new User({
                name: req.body.name,
                email: req.body.email,
                passwordHash,
                phone: req.body.phone,
                // isAdmin is NEVER taken from the request body - anyone could
                // otherwise register themselves as an administrator. Public
                // registration always creates a regular customer account.
                isAdmin: false,
                street: req.body.street,
                apartment: req.body.apartment,
                zip: req.body.zip,
                city: req.body.city,
                country: req.body.country
            });

            user = await user.save();

            return res.status(201).json({
                success: true,
                message: 'User created successfully',
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone
                }
            });

        } catch (error) {

            // Handles a race where two requests pass the findOne() check
            // above at the same time (email has a unique index at the DB level).
            if (error.code === 11000) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already exists'
                });
            }

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }
    }
);


// ======================
// LOGIN USER
// ======================
router.post('/login', loginValidation, validate, async (req, res) => {

        try {

            const user = await User.findOne({
                email: req.body.email.toLowerCase().trim()
            });

            const secret = process.env.secret;

            // Same generic message whether the email doesn't exist or the
            // password is wrong, so callers can't use this endpoint to find
            // out which emails are registered.
            if (
                !user ||
                !(await bcrypt.compare(req.body.password, user.passwordHash))
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid email or password'
                });
            }

            const token = jwt.sign(
                {
                    userId: user.id,
                    isAdmin: user.isAdmin,
                    tokenVersion: user.tokenVersion || 0
                },
                secret,
                { expiresIn: '3d' }
            );

            return res.status(200).json({
                success: true,
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    isAdmin: user.isAdmin,
                },
                token,
            });

        } catch (error) {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }
    }
);


// ======================
// GET USER BY ID (self or admin only - was previously open to any logged-in user)
// ======================
router.get('/:id', isSelfOrAdmin, async (req, res) => {

    try {

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid User ID'
            });
        }

        const user = await User.findById(req.params.id)
            .select('-passwordHash');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json(user);

    } catch (error) {

        return res.status(500).json({
            success: false,
            error: error.message
        });

    }
});


// ======================
// DELETE USER (admin only - was previously open to any logged-in user)
// ======================
router.delete('/:id', isAdmin, async (req, res) => {

    try {

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid User ID'
            });
        }

        const user = await User.findByIdAndDelete(
            req.params.id
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            error: error.message
        });

    }
});

module.exports = router;
