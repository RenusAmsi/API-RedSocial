const express = require('express');
const multer = require('multer');
const router = express.Router();
const userController = require('../controllers/user');
const check = require('../middlewares/auth');

//config de subida
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './uploads/avatars/')}
  ,
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, "avatar-" + uniqueSuffix + '-' + file.originalname);
  }
});

const uploads = multer({storage: storage});
//Definir rutas

router.get("/prueba-user", check.auth,userController.pruebaUser);
router.post("/register", userController.register);
router.post("/login", userController.login);
router.get("/profile/:id", check.auth , userController.profile);
router.get("/list/:page{\\?}", check.auth , userController.list);
router.put("/update", check.auth , userController.update);
router.post("/upload", [check.auth,uploads.single("file0")] , userController.upload);
router.get("/avatar/:file", userController.avatar);
router.get("/counters/:id{\\?}", check.auth, userController.counters);

//exportar rutas
module.exports = router;