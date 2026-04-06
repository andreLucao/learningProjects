const jwt = require('jsonwebtoken');

async function authenticateToken(req, res, next) {
    const authToken = req.cookies.authToken;
    console.log(req.cookies);


    //always use jwt.verify like this here ASYNC
    //sync jwt blocks the event loop and is bad for concurrency
    const response = jwt.verify(authToken, process.env.JWT_SECRET, async (err, user) =>{
        if(err) {
            //console.log(err)
            if (err.name === 'TokenExpiredError') return await attemptRefreshToken(req, res, next);

            return res.sendStatus(403);
        }

        req.user = user;
        next();
        //console.log(response);

    })
    //next();
}


async function attemptRefreshToken(req, res, next) {
    const refreshToken = req.cookies.refreshToken;
    if(!refreshToken)
    

    next();
}

module.exports = authenticateToken;


/**
import { promisify } from "util";
const verifyAsync = promisify(jwt.verify);

const decoded = await verifyAsync(token, secret);
 */