const mongoose  = require(`mongoose`);

const productSchema = mongoose.Schema({
    name : {
        type : String,
        required : true
    },
    description : {
        type : String,
        required : true
    },
    richDescription : {
        type : String,
        default : ''
    },

    image : {
        type : String,
        default : ''
    },
    images : [{
        type : String,
    }],
    brand : {
        type : String,
        default : '' 
    },   
    price : {
        type : Number,
        default : 0 
    },
    category: {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'Category',
        required : true
    },
    countInStock : {
        type : Number,
        required : true,
        min : 0,
    }, 
    rating:{
        type : Number,
        default : 0
    }, 
    numReviews : {
        type : Number,
        default : 0
    },
    isFeatured : { // isFeatured is used to show featured products on homepage or on frontend
        type : Boolean,
        default : false
    },
    dateCreated : {
        type : Date,
        default : Date.now
    }
})
// due to exports we can use this model in other files also

exports.Product = mongoose.model('Product', productSchema);