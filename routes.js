const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
    res.json({message: 'api com cors 2'});
});

module.exports = router;