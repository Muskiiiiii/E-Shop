//express-jwt is a middleware that validates JSON Web Tokens and sets req.user
const { expressjwt } = require('express-jwt');

// this function is used to check whether the token or user is valid or not
function authjwt() {
    const secret = process.env.secret;
    return expressjwt({
        secret: secret,
        algorithms: ['HS256'],
        isRevoked: isRevoked  //Even if the token is valid, block this user if they are banned / deleted / logged out
    }).unless({
        path:[
            { url: /\public\/uploads\/(.*)/, methods:[ 'GET', 'OPTIONS'] },
            { url: /\/api\/v1\/products(.*)/, methods:[ 'GET', 'OPTIONS']}, //public route
            { url: /\/api\/v1\/categories(.*)/, methods:[ 'GET', 'OPTIONS']}, //public route
            `/api/v1/users/login`,
            `/api/v1/users/register`
        ]
    })
}

async function isRevoked(req, token) {
    // token.payload contains your JWT data
    if (!token || !token.payload) {
        return false;
    }

    if (token.payload.isAdmin === false) {
        return true;   
    }

    return false;      //allow
}


module.exports = authjwt;
