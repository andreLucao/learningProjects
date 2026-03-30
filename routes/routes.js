const express = require("express");
const router = express.Router();
const userController = require( '../controllers/userController');

router.post('/', userController.create);
router.get('/', userController.getAll);
router.post('/getUser', userController.getUser);
router.post('/redis', userController.setRedis);

module.exports = router;