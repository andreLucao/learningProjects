const jwt = require('jsonwebtoken');
const { verify } = require('crypto');
const prisma = require('../lib/prisma');
const crypto = require('crypto');

async function authenticateToken(req, res, next) {
    const authToken = req.cookies.authToken;
    //console.log(req.cookies);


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
    const authToken = req.cookies.authToken;

    if(!refreshToken || !authToken) return res.redirect(301, `${process.env.FRONTEND_URL}/login`);

    const user = await new Promise((resolve, reject) => {
        jwt.verify(authToken, process.env.JWT_SECRET, { ignoreExpiration: true }, (err, decoded) => {
            if (err) reject(err);
            else resolve(decoded);
        });
    });

    if (!user) return res.redirect(301, `${process.env.FRONTEND_URL}/login`);

    let dbRefreshToken;
    try {
        dbRefreshToken = await prisma.user.findFirst({
            where: {email: user.email},
            select: {refreshToken: true, refreshTokenExpire: true}
        });


    } catch (error) {
        console.error("DB call failed:", error);
        return res.redirect(301, `${process.env.FRONTEND_URL}/login`);
    }

    const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');

    if (hashedRefreshToken !== dbRefreshToken.refreshToken || Date.now() > dbRefreshToken.refreshTokenExpire) {
        return res.redirect(301, `${process.env.FRONTEND_URL}/login`);
    }
        
    const newAuthToken = jwt.sign(
        {email: user.email},
        process.env.JWT_SECRET,
        {expiresIn: 100}
    )
    
    const cookieOptions = {
        httpOnly: true,
        //secure: true, //secure true means https only --> blocks localhost
        sameSite: 'strict',
    }

    res.cookies('authToken', newAuthToken, {...cookieOptions, maxAge: 60* 60 * 1000});
    next();
}

module.exports = authenticateToken;


/**
import { promisify } from "util";
const verifyAsync = promisify(jwt.verify);

const decoded = await verifyAsync(token, secret);
 */