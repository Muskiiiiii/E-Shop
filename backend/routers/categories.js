const mongoose = require('mongoose');
const {Category} = require('../models/category');
const express = require('express');
const router = express.Router();
const validate = require('../middleware/validate');
const { categoryValidation } = require('../validators/categoryValidator');
const isAdmin = require('../helpers/isAdmin');


router.get(`/`, async (req, res) => {

    try {

        const categoryList = await Category.find();

        return res.status(200).send(categoryList);

    } catch (error) {

        return res.status(500).json({
            success: false,
            error: error.message
        });

    }
});

router.get(`/:id`, async (req, res) => {

    try {

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Category ID'
            });
        }

        const category = await Category.findById(req.params.id);

        if (!category) {
            // Previously this sent a 500 response AND then fell through to
            // send a second (200) response below, which crashes Express
            // with "Cannot set headers after they are sent".
            return res.status(404).json({
                success: false,
                message: 'The category with the given ID was not found.'
            });
        }

        return res.status(200).send(category);

    } catch (error) {

        return res.status(500).json({
            success: false,
            error: error.message
        });

    }
});

//with put method i can update the category in the database - admin only
router.put(
    '/:id',
    isAdmin,
    categoryValidation,
    validate,
    async (req, res) => {

        try {

            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Category ID'
                });
            }

            const category =
                await Category.findByIdAndUpdate(
                    req.params.id,
                    {
                        name: req.body.name,
                        icon: req.body.icon,
                        color: req.body.color
                    },
                    { new: true }
                );

            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: 'Category not found'
                });
            }

            return res.status(200).json({
                success: true,
                category
            });

        } catch (error) {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }
    }
);

//this is used for creation of the category in the database - admin only
router.post(
    '/',
    isAdmin,
    categoryValidation,
    validate,
    async (req, res) => {

        try {

            let category = new Category({
                name: req.body.name,
                icon: req.body.icon,
                color: req.body.color
            });

            category = await category.save();

            if (!category) {
                return res.status(400).json({
                    success: false,
                    message: 'Category cannot be created'
                });
            }

            return res.status(201).json({
                success: true,
                category
            });

        } catch (error) {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }
    }
);


router.delete('/:id', isAdmin, async (req, res) => {

    try {

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Category ID'
            });
        }

        const category =
            await Category.findByIdAndDelete(
                req.params.id
            );

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Category deleted successfully'
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            error: error.message
        });

    }
});


module.exports = router;
