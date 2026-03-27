const mongoose = require('mongoose');
const {Category}  = require('../models/category');
const {Product}  = require('../models/product');
const express = require('express');
const router = express.Router();
const multer = require('multer');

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

const uploadOptions = multer({ storage: storage });


router.get(`/`, async (req, res) => {
    const productList = await Product.find();
    if(!productList) {
        res.status(500).json({success : false});
    }   
    res.send(productList);
});
//post method is used for creating data in the server 
// and it will get the data from the frontend by using req.body

router.post(`/`, uploadOptions.single('image'), async (req, res) => {
    const category = await Category.findById(req.body.category);
    if(!category) return res.status(400).send('Invalid Category');

    const file = req.file;
    if (!file) return res.status(400).send('No image in the request');

    const fileName = req.file.filename;
    const basePath = `${req.protocol}://${req.get('host')}/public/uploads/`;

    let product = new Product({
        name : req.body.name,
        description: req.body.description,
        richDescription : req.body.richDescription,
        image : `${basePath}${fileName}`, // for generating the url like //http://localhost:3000/public/uploads/image.jpg
        brand : req.body.brand,
        category : req.body.category,
        price : req.body.price,
        countInStock : req.body.countInStock,
        rating : req.body.rating,
        numReviews : req.body.numReviews,
        isFeatured : req.body.isFeatured   
    })
    product = await product.save();
    if(!product)
        return res.status(500).send('The product cannot be created');
    res.send(product);
});

//this is for getting single product by id
router.get(`/:id`, async (req, res) => {
    const product = await Product.findById(req.params.id).populate('category');
    if(!product) {
        res.status(500).json({message : 'The product with the given ID was not found.'});
    }
    res.status(200).send(product);
});

//product updation
router.put(`/:id`, async (req, res) => {
    const category = await Category.findById(req.body.category);
    if(!category) return res.status(400).send('Invalid Category');
    
    const product = await Product.findByIdAndUpdate(req.params.id, {
        name : req.body.name,
        description: req.body.description,
        richDescription : req.body.richDescription,
        image : req.body.image,
        brand : req.body.brand,
        category : req.body.category,
        price : req.body.price,
        countInStock : req.body.countInStock,   
        rating : req.body.rating,
        numReviews : req.body.numReviews,
        isFeatured : req.body.isFeatured   
    }, { new : true}) //new:true is used to get the updated data    
    if(!product)
        return res.status(500).send('the product cannot be updated!');
    res.send(product);
});

router.delete('/:id', async (req, res) => {

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid Category ID'
        });
    }

    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Product deleted successfully'
        });

    } catch (error) {
        console.error('DELETE PRODUCT ERROR 👉', error);

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

//this api is used for getting the total count of products
router.get(`/get/count`, async(req,res) => {
    const productCount = await Product.countDocuments();
    if(!productCount) {
        res.status(500).json({success : false});
    }
    res.status(200).send({count : productCount});
}); 

//this api is used for getting the featured products
router.get(`/get/featured`, async(req,res) => {
    const featuredProducts = await Product.find({isFeatured: true});
    if(!featuredProducts) {
        res.status(500).json({success : false});
    }
    res.status(200).send({count : featuredProducts});
});

//now filtering the featured products by a category
//now filtering through query params 

router.get(`/`, async(req,res) => {
    //localhost:3000/api/v1/products?categories=23424234,23423423
    let filter = {};
    if(req.query.categories) {// agar user ne categories diye hain to
        filter = {category: req.query.categories.split(',')}
    }
    const products = await Product.find(filter);// filter me jo categories hai unke hisab se hi products laega, otherwise sab laega
    if(!products) {
        res.status(500).json({success : false});
    }
    res.status(200).send(products);
});

//now the user can upload multiple images for a product and we will save the urls of those images in the database 
// and we will also return those urls to the frontend so that they can be displayed on the frontend
router.put(`/gallary-images/:id`, uploadOptions.array('images', 10), async (req, res) => {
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

    console.log("IMAGES PATHS 👉", imagesPaths);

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





