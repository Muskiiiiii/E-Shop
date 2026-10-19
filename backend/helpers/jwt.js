//express-jwt is a middleware that validates JSON Web Tokens and sets req.auth
const { expressjwt } = require('express-jwt');

// this function is used to check whether the token or user is valid or not
function authjwt({ checkUserRevocation = false } = {}) {
    const secret = process.env.secret;
    const options = {
        secret: secret,
        algorithms: ['HS256']
    };

    // Only user-service owns the user lookup required for token revocation.
    // Other services still validate the JWT signature without loading User.
    if (checkUserRevocation) {
        options.isRevoked = isRevoked;
    }

    return expressjwt(options).unless({
        path:[
            { url: /\/public\/uploads\/(.*)/, methods: ['GET', 'OPTIONS'] },
            { url: /\/api\/v1\/products(.*)/, methods:[ 'GET', 'OPTIONS']}, //public route
            { url: /\/api\/v1\/categories(.*)/, methods:[ 'GET', 'OPTIONS']}, //public route
            { url: /\/api\/v1\/users\/login/, methods: ['POST'] },
            { url: /\/api\/v1\/users$/, methods: ['POST'] },
            // NOTE: orders and payments routes are intentionally NOT excluded any more.
            // They previously allowed unauthenticated order creation / payment
            // creation / payment verification, which let anyone place orders or
            // attempt payment actions on any order. They now require a valid JWT.
                    ]
                })
            }


// Blocks a token if the user behind it no longer exists, or if the
// user's tokenVersion has been bumped (e.g. forced logout / password reset)
// since the token was issued. This makes tokens revocable instead of the
// previous implementation which always returned false.
async function isRevoked(req, token) {
    try {
        const payload = token && token.payload;

        if (!payload || !payload.userId) {
            return true;
        }

        const { User } = require('../models/user');
        const user = await User.findById(payload.userId).select('tokenVersion');

        if (!user) {
            return true; // user deleted -> token is no longer valid
        }

        const tokenVersion = payload.tokenVersion || 0;

        return tokenVersion !== (user.tokenVersion || 0);

    } catch (error) {
        // Fail closed: if we can't verify, treat the token as revoked
        return true;
    }
}


module.exports = authjwt;
