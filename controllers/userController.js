const prisma = require("../lib/prisma");
const redis = require("../lib/redis");

exports.create = async (req, res) => {
    try {
        const { name, email } = req.body;

        const value = await redis.get('key');

        const user = await prisma.user.create({
            data: { name, email },
        })

        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao criar usuário' });
        console.log(error);
    }
};

exports.getAll = async (req, res) => {
    try {
        const users = await prisma.user.findMany();
        res.json(users);
    } catch (error){
        res.status(500).json({ error: 'erro ao buscar usuário' });
    }
};

exports.getUser = async (req, res) => {
    try {
        const start = performance.now();

        const {id} = req.body;
        let user = null;

        user = await redis.get(id);

        if(!user) {
            user = await prisma.user.findFirst({
                where: {id: id}
            });
        }
        
        const end = performance.now();

        console.log(`time ${end - start}`);
        res.json(user);
    } catch (error){
        res.status(500).json({ error: 'erro ao buscar usuário' });
    }
};

exports.setRedis = async (req, res) => {
    try {

        const {id, name} = req.body;
        //console.log(id);
        
        const data = await redis.set(id, name);

        res.json(data);

    } catch (error) {
        console.log(error);
    }
}