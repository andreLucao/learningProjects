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
    //console.log(id);
    
    //longUrl;
}


exports.enshortUrl = async (req, res) => {
    try {
        let { longUrl } = req.body;

        //increases the value of the incr
        //always creates the url with the next value
        let INCR = await redis.incr(process.env.INCR_KEY);

        let shortUrl = await enshortUrl(INCR);
        console.log(`shortned url ${shortUrl}`);


        //por enquanto, só cria
        let response = await prisma.url.create({
            data: {shortUrl, longUrl}
        })

        res.json(response);

    } catch (error) {
        console.log(error);
        res.json(error);
    }
}
