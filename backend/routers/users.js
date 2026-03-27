const {User} = require('../models/user');
const express = require('express');
const router = express.Router();   
const bcrypt = require('bcryptjs'); 
const jwt = require('jsonwebtoken');


//get method is used for fetching data from the server
//here we are fetching all the users from the database

router.get(`/`, async (req, res) => {
    const userList = await User.find().select('-passwordHash'); // '-passwordHash' means we don't want to send passwordHash field in the response   

    if(!userList) {
        res.status(500).json({success : false});
    }   
    res.send(userList);
});

//post method is used for creating data in the server
//here we are adding a new user in the database

router.post(`/`, async (req, res) => {
    let user = new User({
        name: req.body.name,
        email: req.body.email,
        passwordHash: bcrypt.hashSync(req.body.password, 10), // here 10 is the salt value
        phone: req.body.phone,
        isAdmin: req.body.isAdmin,
        street: req.body.street,
        apartment: req.body.apartment,
        zip: req.body.zip,
        city: req.body.city,
        country: req.body.country
    });

    //Is user ko MongoDB database me store karo
    user = await user.save();
    if(!user)
    return res.status(404).send('the user cannot be created!');

    res.send(user);
});

// this is for checking whether user exists or not
router.post('/login', async (req, res) => {
    const user = await User.findOne({ email: req.body.email });
    const secret = process.env.secret;

    if(!user){
        return res.status(400).send('The user not found');
    }
    //here we are comparing the password entered by user with the password stored in the database by using bcrypt.compareSync method
    if(user && bcrypt.compareSync(req.body.password, user.passwordHash)) {
        const token = jwt.sign(// this method is used to create a jwt token
            {
                userId: user.id,
                isAdmin: user.isAdmin
            },
            secret, // this is the secret key
            { expiresIn: '1d' } // token will expire in 1 day
        );
        res.status(200).send({user: user.email, token: token});
    } else {
        res.status(400).send('password is wrong!');
    }   
});

// this is for getting single user by id
router.get(`/:id`, async (req, res) => {
    const user = await User.findById(req.params.id).select('-passwordHash');// '-passwordHash' means we don't want to send passwordHash field in the response        
    if(!user) {
        res.status(500).json({message : 'The user with the given ID was not found.'});
    }
    res.status(200).send(user);
});

router.delete('/:id', async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid Category ID'
        });
    }
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });

    } catch (error) {
        console.error('DELETE USER ERROR 👉', error);

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

router.get(`/get/count`, async(req,res) => {
    const userCount = await User.countDocuments();
    if(!userCount) {
        res.status(500).json({success : false});
    }
    res.status(200).send({count : userCount});
}); 

module.exports = router;