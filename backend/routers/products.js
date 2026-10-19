const mongoose = require('mongoose');
const {Category}  = require('../models/category');
const {Product}  = require('../models/product');
const express = require('express');
const router = express.Router();
const multer = require('multer');
const crypto = require('crypto');
const validate = require('../middleware/validate');
const { productValidation } = require('../validators/productValidator');
const isAdmin = require('../helpers/isAdmin');

const FILE_TYPE_MAP = { // this is used to validate the file type of the uploaded image and to get the extension of the file
    'image/png': 'png',
    'image/jpeg': 'jpeg',
    'image/jpg': 'jpg'
}   

//multer is used for uploading images to the server and it takes an object as an argument which has the storage property 
// which is used to specify the storage location of the images and the filename property which is used to specify the name of the image file

const storage = multer.diskStorage({
    destination: function (req, file, cb) { // cb is a callback function which is used to specify the destination of the uploaded file
        const isValid = FILE_TYPE_MAP[file.mimetype]; // here we are checking if the file type of the uploaded file is valid or not by using the FILE_TYPE_MAP object
        if (!isValid) {
            return cb(new Error('Invalid image type'), null);
        }
        cb(null, 'public/uploads')
    },
    filename: function (req, file, cb) {
      const fileName = file.originalname.split('.').slice(0, -1).join('.').split(' ').join('-');
      const extension = FILE_TYPE_MAP[file.mimetype];
      if (!extension) {
        return cb(new Error('Invalid image type'), null);
      }
      cb(null, `${fileName}-${Date.now()}.${extension}`);  // here we are generating the name of the image file by using the original name of the file 
      // and adding the current timestamp to it to make it unique and also replacing the spaces with hyphens to avoid any issues with the file name
    }
});    

const uploadOptions = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB per file - previously unbounded
});

// These routes are called synchronously by order-service. The token comes
// from the authenticated shopper and the additional service token prevents
// clients from using this stock operation directly.
function isOrderService(req, res, next) {
    const suppliedToken = req.get('x-service-token');
    const serviceToken = process.env.SERVICE_AUTH_TOKEN || process.env.secret;

    if (!suppliedToken || !serviceToken) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const suppliedBuffer = Buffer.from(suppliedToken);
    const expectedBuffer = Buffer.from(serviceToken);

    if (
        suppliedBuffer.length !== expectedBuffer.length ||
        !crypto.timingSafeEqual(suppliedBuffer, expectedBuffer)
    ) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    next();
}

function validStockItems(items) {
    return Array.isArray(items) && items.length > 0 && items.every(item =>
        mongoose.Types.ObjectId.isValid(item.productId) &&
        Number.isInteger(item.quantity) && item.quantity > 0
    );
}

async function restoreStock(items) {
    await Promise.all(
        items.map(({ productId, quantity }) =>
            Product.findByIdAndUpdate(productId, { $inc: { countInStock: quantity } })
        )
    );
}


// Registered before "/:id" so "/get/count" is never swallowed by the
// ":id" param route below.
router.get(`/get/count`, async (req, res) => {
    try {
        const productCount =
            await Product.countDocuments();

        return res.status(200).json({
            success: true,
            count: productCount
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
});


router.get('/', async (req, res) => {

    try {

        let filter = {};

        if (req.query.search) {
            filter.name = {
                $regex: req.query.search,
                $options: 'i'
            };
        }

        if (req.query.categories) {
            filter.category =
                req.query.categories.split(',');
        }

        const page =
            parseInt(req.query.page) || 1;

        const limit =
            parseInt(req.query.limit) || 10;

        const skip =
            (page - 1) * limit;

        const totalProducts =
            await Product.countDocuments(filter);

        const productList =
            await Product.find(filter)
                .populate('category')
                .skip(skip)
                .limit(limit);

        return res.status(200).json({
            success: true,
            page,
            limit,
            totalProducts,
            totalPages:
                Math.ceil(totalProducts / limit),
            products: productList
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            error: error.message
        });

    }
});

// Internal order-service operation: validate all referenced products and
// reserve their stock atomically per product. It is intentionally kept in
// product-service because Product is the owner of stock.
router.post('/internal/reserve-stock', isOrderService, async (req, res) => {
    const { items } = req.body;

    if (!validStockItems(items)) {
        return res.status(400).json({ success: false, message: 'Invalid stock reservation items' });
    }

    try {
        const productIds = items.map(item => item.productId);
        const products = await Product.find({ _id: { $in: productIds } });

        if (products.length !== productIds.length) {
            return res.status(404).json({
                success: false,
                message: 'One or more products in the order were not found'
            });
        }

        const productsById = new Map(products.map(product => [product._id.toString(), product]));
        const reservedItems = [];

        for (const item of items) {
            const updatedProduct = await Product.findOneAndUpdate(
                { _id: item.productId, countInStock: { $gte: item.quantity } },
                { $inc: { countInStock: -item.quantity } },
                { new: true }
            );

            if (!updatedProduct) {
                await restoreStock(reservedItems);
                const product = productsById.get(item.productId);
                return res.status(400).json({
                    success: false,
                    message: `${product ? product.name : 'A product'} does not have enough stock`
                });
            }

            reservedItems.push(item);
        }

        return res.status(200).json({
            success: true,
            products: items.map(item => {
                const product = productsById.get(item.productId);
                return { id: product.id, name: product.name, price: product.price };
            })
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
});

// Used only if order/order-item persistence fails after a reservation.
router.post('/internal/restore-stock', isOrderService, async (req, res) => {
    const { items } = req.body;

    if (!validStockItems(items)) {
        return res.status(400).json({ success: false, message: 'Invalid stock restoration items' });
    }

    try {
        await restoreStock(items);
        return res.status(200).json({ success: true });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
});

//post method is used for creating data in the server 
// and it will get the data from the frontend by using req.body

router.post(
    '/',
    isAdmin,
    productValidation,
    validate,
    uploadOptions.single('image'),
    async (req, res) => {

        try {

            const category = await Category.findById(
                req.body.category
            );

            if (!category) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Category'
                });
            }

            const file = req.file;

            if (!file) {
                return res.status(400).json({
                    success: false,
                    message: 'No image in the request'
                });
            }

            const fileName = file.filename;

            const basePath =
                `${req.protocol}://${req.get('host')}/public/uploads/`;

            let product = new Product({
                name: req.body.name,
                description: req.body.description,
                richDescription: req.body.richDescription,
                image: `${basePath}${fileName}`,
                brand: req.body.brand,
                category: req.body.category,
                price: req.body.price,
                countInStock: req.body.countInStock,
                rating: req.body.rating,
                numReviews: req.body.numReviews,
                isFeatured: req.body.isFeatured
            });

            product = await product.save();

            return res.status(201).json({
                success: true,
                product
            });

        } catch (error) {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }
    }
);

//this is for getting single product by id
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id).populate('category');

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        return res.status(200).json({
            success: true,
            product
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

//product updation
router.put(
    '/:id',
    isAdmin,
    uploadOptions.single('image'),
    productValidation,
    validate,
    async (req, res) => {

        try {

            // Validate Product ID
            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Product ID'
                });
            }

            // Check if Category exists
            const category = await Category.findById(
                req.body.category
            );

            if (!category) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid Category'
                });
            }

            // Find existing product
            const existingProduct = await Product.findById(
                req.params.id
            );

            if (!existingProduct) {
                return res.status(404).json({
                    success: false,
                    message: 'Product not found'
                });
            }

            // Keep old image by default
            let imagePath = existingProduct.image;

            // If new image uploaded, replace old image
            if (req.file) {

                const fileName = req.file.filename;

                const basePath =
                    `${req.protocol}://${req.get('host')}/public/uploads/`;

                imagePath = `${basePath}${fileName}`;
            }

            const product = await Product.findByIdAndUpdate(
                req.params.id,
                {
                    name: req.body.name,
                    description: req.body.description,
                    richDescription: req.body.richDescription,
                    image: imagePath,
                    brand: req.body.brand,
                    category: req.body.category,
                    price: req.body.price,
                    countInStock: req.body.countInStock,
                    rating: req.body.rating,
                    numReviews: req.body.numReviews,
                    isFeatured: req.body.isFeatured
                },
                { new: true }
            );

            return res.status(200).json({
                success: true,
                product
            });

        } catch (error) {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }
    }
);



//now the admin can upload multiple images for a product and we will save the urls of those images in the database
// and we will also return those urls to the frontend so that they can be displayed on the frontend
router.put(`/gallary-images/:id`, isAdmin, uploadOptions.array('images', 10), async (req, res) => {
    if(!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid Product ID'
        });
    }
    const files = req.files;
    
    let imagesPaths = [];
    const basePath = `${req.protocol}://${req.get('host')}/public/uploads/`;
    if (files && files.length > 0) {
        imagesPaths = files.map(file => {
            return `${basePath}${file.filename}`;
        });
    }   

    const product = await Product.findByIdAndUpdate(
        req.params.id, {
        images : imagesPaths
    }, 
    {new : true}) 
       
    if(!product)     
        return res.status(500).send('the gallery cannot be updated!');
    res.send(product);
});

module.exports = router;





