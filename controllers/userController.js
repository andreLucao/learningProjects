const prisma = require("../lib/prisma");

exports.create = async (req, res) => {
    try {
        const { name, email } = req.body;

        const user = await prisma.user.create({
            data: { name, email },
        })

        res.status(201).json(user);
    } catch (error) {
        if(error.code === 'P2002') {
            return res.status(409).json({ error: 'email já cadastrado' });
        }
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