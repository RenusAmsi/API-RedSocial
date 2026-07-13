const express = require('express');
const router = express.Router();
const followController = require('../controllers/follow');
const check = require('../middlewares/auth');

//Definir rutas

router.get("/prueba-follow", followController.pruebaFollow);
router.post("/save", check.auth, followController.saveFollow);
router.delete("/unfollow/:id", check.auth, followController.unfollow);
router.get("/following/:id{\\?}/:page{\\?}", check.auth, followController.followingUsers);
router.get("/followed/:id{\\?}/:page{\\?}", check.auth, followController.followedUsers);

//exportar rutas
module.exports = router;