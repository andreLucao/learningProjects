require('dotenv').config();
const express = require("express");
const cors = require("cors");
const rateLimiter = require("./middlewares/rateLimiter");

const app = express();

const corsOptions = {
    origin: ['http://localhost:3000'],
    methods: [ "GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeades: ["Content-Type", "Authorization"],
    credentials: true,
}

app.use(cors(corsOptions));
app.use(express.json());

app.use(rateLimiter.rateLimiter);

const routes = require('./routes/routes');
app.use('/', routes);

module.exports = app;