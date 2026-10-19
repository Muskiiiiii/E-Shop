const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    passwordHash: {
        type: String,
        required: true
    },
    // Bumped whenever all existing tokens for this user should be invalidated
    // (logout-everywhere, password reset, ban, etc). Checked in helpers/jwt.js.
    tokenVersion: {
        type: Number,
        default: 0
    },
    phone: {
        type: String,   
        default: ''
    },
    isAdmin: {  
        type: Boolean,
        default: false
    },
    street: {
        type: String,
        default: ''
    },
    apartment: {
        type: String,
        default: ''
    },
    zip: {
        type: String,
        default: ''
    },
    city: {
        type: String,
        default: ''
    },
    country: {
        type: String,
        default: ''
    },
    
    dateCreated: {
        type: Date,
        default: Date.now
    }

});

userSchema.virtual('id').get(function() {
    return this._id.toHexString();
});

userSchema.set('toJSON', {
    virtuals: true,
});

exports.User = mongoose.model('User', userSchema);