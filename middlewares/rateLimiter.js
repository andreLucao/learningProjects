const redis = require('../lib/redis');

exports.rateLimiter = async (req, res, next) => {

    let ip = req.ip;

    let amount = await redis.incr(ip);
    if (amount === 1) {
        let expirationTime = await redis.expire(ip, 150);
        console.log(expirationTime);
    }

    if (amount > 10) {
        return res.status(429).json('Too Many Requests!');
    }

    next();
}