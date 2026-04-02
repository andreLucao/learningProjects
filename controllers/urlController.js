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

            const lock = await redis.set(`shortUrlKey:${shortUrl}`, 1, { NX: true , EX: 5 });
        
            if (lock) {
                try {
                    redirectUrl = await prisma.url.findUnique({
                    where: {
                        shortUrl: shortUrl,
                    },
                });

                if (!redirectUrl) return res.status(404).json({ error: "URL not found" });

                await redis.set(shortUrl, redirectUrl.longUrl, 'EX', 3600);
                redirectUrl = redirectUrl.longUrl;

            } catch (error) {
                console.log(error);
                res.status(500).json(error);
            }
                finally {

                    //this here can be improved to only allow the request that set the lock delete it, something like:
                    /* 
                        const lockValue = randomUUID()
                        await redis.set(lockKey, lockValue)

                        const current = redis.get(lockKey)
                        if(current === lockValue) await redis.del(lockKey);
                    */
                   
                    await redis.del(`shortUrlKey:${shortUrl}`);
                }
            }
            else {
                const MAX_RETRIES = 10;
                const RETRY_DELAY_MS = 150;
    
                for(let attempt = 0; attempt < MAX_RETRIES; attempt++){
                    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    
                    redirectUrl = await redis.get(shortUrl);
    
                    if(redirectUrl) break;
                }
            }
            
        }
        
        res.redirect(301, redirectUrl);

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Internal server error" });
    }
}