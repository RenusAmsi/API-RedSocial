const express = require('express');
const router = express.Router();
const publicationController = require('../controllers/publication');
const check = require('../middlewares/auth');
const multer = require('multer');

//config de subida
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './uploads/publications/')}
  ,
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, "pub-" + uniqueSuffix + '-' + file.originalname);
  }
});

const uploads = multer({storage: storage});


//Rutas de prueba
router.get("/prueba-publication", check.auth, publicationController.pruebaPublication);

//Definir rutas
router.get("/prueba-publication", publicationController.pruebaPublication);

router.post("/save", check.auth, publicationController.savePublication);
router.get("/detail/:id", check.auth, publicationController.detail);
router.delete("/remove/:id", check.auth, publicationController.remove);
router.get("/userPost/:id/:page{\\?}", check.auth, publicationController.userPosts);
router.post("/upload/:id", [check.auth, uploads.single('file0')], publicationController.upload);
router.get("/media/:file",  publicationController.media);
router.get("/feed/:page{\\?}", check.auth, publicationController.feed);

//exportar rutas
module.exports = router;