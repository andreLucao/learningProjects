const express = require("express");
const router = express.Router();
const userController = require( '../controllers/userController');
const urlController = require("../controllers/urlController");

router.post('/', userController.create);
router.get('/', userController.getAll);
router.post('/getUser', userController.getUser);
router.post('/redis', userController.setRedis);

router.post('/short', urlController.enshortUrl);
router.get('/redirect/:id', urlController.redirectUrl);

module.exports = router;