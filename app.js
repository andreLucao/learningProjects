require('dotenv').config();
const express = require("express");
const cors = require("cors");
const cookieParser = require('cookie-parser');

const jwt = require("jsonwebtoken");

const app = express();

const corsOptions = {
    origin: ['http://localhost:3000'],
    methods: [ "GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeades: ["Content-Type", "Authorization"],
    credentials: true,
}

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

const users = [
    {
        "name": 'Luca',
        "age": 34,
    },
    {
        "name": 'Shogo',
        "age": 20,
    }
]

//middleware para verificar jwt
/*app.get('/users', authenticateToken, (req, res) =>{

    //filtra o array users pro um usuário que tem o mesmo nome que o nome no request
    res.json(users.filter(user => user.name === req.user.name));
})

app.post('/login', (req, res)=>{
    //authenticate user

    const username = req.body.username;

    //cria um jwt com o objeto name: username dentro
    const accessToken = jwt.sign({ name: username }, "secrete-key");


    //console.log(accessToken);
    res.json({accessToken: accessToken});
})


function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];


    //header tem o nome de Bearer [codigo], por isso o split
    const token = authHeader && authHeader.split(' ')[1];
    if(token == null) return res.sendStatus(401)

    //the third param is error and the DECODE value
    //verifica o jwt e coloca o user no corpo da requisição feita para /users
    //ISSO RODA ENTRE A CHAMADA E A ROTA
    jwt.verify(token, "secrete-key", (err, user) => {
        if (err) return res.sendStatus(403)
        req.user = user;
        next();
    })

}
*/


const routes = require('./routes/routes');
const authRoutes = require("./routes/authRoute");


const authMiddleware = require('./middlewares/authMiddleware');

app.use('/users', authMiddleware, routes);

app.use('/auth' ,authRoutes);

module.exports = app;