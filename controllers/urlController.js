require('dotenv').config();
const prisma = require('../lib/prisma');
const redis = require('../lib/redis');
const Hashids = require('hashids/cjs');
const Buffer = require('buffer/').Buffer

async function enshortUrl(INCR) {

    const hashids = new Hashids('my-salt', 3, '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz')
    console.log(`incr in function before hash ${INCR}`);
    let shortUrl = hashids.encode(INCR);

    console.log(shortUrl);

    return shortUrl;
}


exports.enshortUrl = async (req, res) => {
    try {
        let { longUrl } = req.body;

        if (!longUrl) return res.status(400).json({ error: "longUrl is required" });

        let INCR = await redis.incr(process.env.INCR_KEY);

        let shortUrl = await enshortUrl(INCR);
        //console.log(`shortned url ${shortUrl}`);

        let response = await prisma.url.create({
            data: {shortUrl, longUrl}
        })

        res.json(response);

    } catch (error) {
        console.log(error);
        res.json(error);
    }
}


exports.redirectUrl = async (req, res) => {
    try {
        const shortUrl  = req.params.id;

        let redirectUrl = null;
        redirectUrl = await redis.get(shortUrl);

        if(!redirectUrl){
            redirectUrl = await prisma.url.findUnique({
                where: {
                    shortUrl: shortUrl,
                },
            });

            if (!redirectUrl) return res.status(404).json({ error: "URL not found" });

            await redis.set(shortUrl, redirectUrl.longUrl, 'EX', 3600);
            redirectUrl = redirectUrl.longUrl;
        }

        res.redirect(301, redirectUrl);

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Internal server error" });
    }
}