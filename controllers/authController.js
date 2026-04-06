const prisma = require("../lib/prisma");
const jwt = require('jsonwebtoken');
const crypto = require("crypto");


/**
 * login route should work as follow:
 * 
 * receive a request with the user email and password
 * authenticate this user (going to assume this is already done)
 * 
 * create a jwt with user email and expiracy of 15 minutes
 * 
 * create a refreshToken valid for 7 days -> save it to db and add it to the jwt
 * 
 * use res.cookies to set the jwt 
 * 
 */

exports.login = async (req, res) =>{
    const user = req.body.user;
    //console.log(user);
    if(!user) return res.status(404).json('User not received');

    //assume user is authenticated

    const token = jwt.sign(
        {email: user.email },
        process.env.JWT_SECRET, 
        { expiresIn: 7 }, //10 segundos
    );

    const refreshToken = crypto.randomUUID();

    const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');

    const refreshTokenExpireDate = new Date(Date.now() + 7 * 60 * 60 * 24 * 1000);

    try {
        const dbUser = await prisma.user.findFirst({
            where: {email: user.email }
        })

        if(!dbUser) return res.status(404).json({message: 'user not found'});

        const response = await prisma.user.update({
            where: {email: dbUser.email},
            data: {
                refreshToken: hashedRefreshToken,
                refreshTokenExpire: refreshTokenExpireDate
            },

        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({message: 'erro ao salvar refresh token no banco de dados'});
    }

    const cookieOptions = {
        httpOnly: true,
        //secure: true, //secure true means https only --> blocks localhost
        sameSite: 'strict',
    }

    res.cookie('authToken', token, {...cookieOptions, maxAge: 15 * 60 * 1000});
    res.cookie('refreshToken', refreshToken, {...cookieOptions, maxAge: 24 * 60 * 60 * 1000 * 7});

    res.json({message: 'Logged In'});
}

