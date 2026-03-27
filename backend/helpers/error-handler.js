//error handling middleware

function errorHandler(err, req, res, next) {
    //authorization error 
    if(err.name === 'UnauthorizedError') {
        res.status(500).json({message: err.message})    
    }   
    //validation error
    if(err.name === 'ValidationError') {
        res.status(500).json({message: err.message})    
    }   

    return res.status(500).json(err);
}

module.exports = errorHandler;