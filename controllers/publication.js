//Modelos
const Publication = require("../models/publication");

//Modulos
const fs = require("fs");
const path = require("path");

//Servicios
const followService = require("../services/followService");

//acciones de prueba
const pruebaPublication = (req, res) => {
  res.status(200).send({
    message: "Mensaje enviado desde: controllers/publication.js",
  });
};

//Guardar publicacion

const savePublication = async (req, res) => {
  // 1. Recoger datos del body
  const params = req.body;

  // 2. Si no llega el texto, devolver error
  if (!params.text) {
    return res.status(400).send({
      status: "error",
      message: "Debes enviar el texto de la publicación",
    });
  }

  // 3. Crear objeto del modelo
  let newPublication = new Publication(params);

  // 4. Asignar el usuario identificado (del token)
  newPublication.user = req.user.id;

  try {
    // 5. Guardar en la base de datos
    const publicationStored = await newPublication.save();

    return res.status(200).send({
      status: "success",
      message: "Publicación guardada",
      publicationStored,
    });
  } catch (error) {
    return res.status(500).send({
      status: "error",
      message: "Error al guardar la publicación",
    });
  }
};

//Sacar una publicacion
const detail = async (req, res) => {
  //Recoger id de la publicacion de la url
  const publicationId = req.params.id;

  try {
    //Buscar la publicacion
    const publicationStored = await Publication.findById(publicationId);

    if (!publicationStored) {
      return res.status(404).send({
        message: "Publicación no encontrada",
      });
    }

    //devolver Resultado
    return res.status(200).send({
      status: "success",
      publication: publicationStored,
    });
  } catch (error) {
    return res.status(500).send({
      message: "Error al buscar la publicación",
    });
  }
};

//Eliminar publicacion
const remove = async (req, res) => {
  //Recoger id de la publicacion de la url
  const publicationId = req.params.id;

  try {
    //Buscar la publicacion
    const publicationStored = await Publication.findOneAndDelete({
      _id: publicationId,
      user: req.user.id,
    });
    if (!publicationStored) {
      return res.status(404).send({
        message:
          "Publicación no encontrada o no tienes permiso para eliminarla",
      });
    }

    //devolver Resultado
    return res.status(200).send({
      status: "success",
      publication: publicationStored,
    });
  } catch (error) {
    return res.status(500).send({
      message: "Error al eliminar la publicación",
    });
  }
};

//Listar publicaciones de un usuario
const userPosts = async (req, res) => {
  //Sacar el id del usuario de la url
  const userId = req.params.id;

  //Controlar la paginacion
  let page = 1;
  if (req.params.page) {
    page = req.params.page;
  }

  const itemsPerPage = 5;

  try {
  // 1. Contar el TOTAL real de publicaciones de ese usuario en la BD
    const total = await Publication.countDocuments({ user: userId });

    //Buscar publicaciones del usuario
    const publications = await Publication.find({ user: userId })
      .sort("-created_at")
      .populate("user", "-password -role -__v -email -bio ")
      .paginate(page, itemsPerPage);

    if (!publications || publications.length === 0) {
      return res.status(404).send({
        message: "No hay publicaciones para mostrar",
      });
    }

    //Devolver resultado (publicaciones, total de publicaciones, total de paginas)
    return res.status(200).send({
      status: "success",
      page,
      itemsPerPage,
      publications,
      // total_items: publications.length,
      total_items: total,
      // total_pages: Math.ceil(publications.length / itemsPerPage),
      total_pages: Math.ceil(total / itemsPerPage),
    });
  } catch (error) {
    return res.status(500).send({
      message: "Error al sacar las publicaciones del usuario",
    });
  }
};

//Subir archivos
const upload = async (req, res) => {
  const publicationId = req.params.id;

  if (!req.file) {
    return res.status(400).send({
      status: "error",
      message: "No se ha subido ninguna imagen",
    });
  }

  const extension = req.file.originalname.split(".").pop().toLowerCase();
  const validExtensions = ["png", "jpg", "jpeg", "gif"];

  if (!validExtensions.includes(extension)) {
    fs.unlinkSync(req.file.path);
    return res
      .status(400)
      .send({ status: "error", message: "Extensión no válida" });
  }

  try {
    // 1. Buscamos la publicación primero para ver si ya tiene un archivo
    const publicationCheck = await Publication.findOne({
      user: req.user.id,
      _id: publicationId,
    });

    if (!publicationCheck) {
      fs.unlinkSync(req.file.path);
      return res
        .status(404)
        .send({ status: "error", message: "Publicación no encontrada" });
    }

    // 2. Si ya tenía una imagen, la borramos del disco (Opcional pero recomendado)
    if (publicationCheck.file && publicationCheck.file !== "default.png") {
      const oldFilePath = "./uploads/publications/" + publicationCheck.file; // Ajusta tu ruta
      if (fs.existsSync(oldFilePath)) fs.unlinkSync(oldFilePath);
    }

    // 3. Actualizamos con el nuevo nombre
    const publicationUpdate = await Publication.findOneAndUpdate(
      { user: req.user.id, _id: publicationId },
      { file: req.file.filename },
      { new: true },
    );

    return res.status(200).send({
      status: "success",
      publication: publicationUpdate,
      file: req.file,
    });
  } catch (error) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res
      .status(500)
      .send({ status: "error", message: "Error en la subida" });
  }
};

//Devolver archivos multimedia imagenes

const media = async (req, res) => {
  //Sacar el parametro de la url
  const file = req.params.file;

  //montar el path real de la imagen
  const filePath = "./uploads/publications/" + file;
  //Comprobar que existe
  fs.stat(filePath, (err, exists) => {
    if (!exists) {
      return res.status(404).send({
        status: "error",
        message: "La publicacion no existe",
      });
    }

    return res.sendFile(path.resolve(filePath));
  });
};

//Listar todas las publicaciones (feed)
const feed = async (req, res) => {
  // 1. Controlar la paginación
  let page = req.params.page ? parseInt(req.params.page) : 1;
  const itemsPerPage = 5; // Un número más realista para un feed

  try {
    // 2. Obtener array de IDs de personas que sigo
    const myFollows = await followService.followUserIds(req.user.id);

    // 3. Contar el total de publicaciones de esos usuarios (para la paginación)
    const total = await Publication.countDocuments({
      user: { $in: myFollows.following },
    });

    // 4. Buscar publicaciones, poblar datos del usuario y paginar
    const publications = await Publication.find({
      user: { $in: myFollows.following },
    })
      .populate("user", "-password -role -__v -email -bio") // Traemos info del autor
      .sort("-created_at") // De más reciente a más antigua
      .skip((page - 1) * itemsPerPage)
      .limit(itemsPerPage)
      .exec();

    if (!publications || publications.length === 0) {
      return res.status(404).send({
        status: "error",
        message: "No hay publicaciones para mostrar en tu feed",
      });
    }

    // 5. Devolver resultado final
    return res.status(200).send({
      status: "success",
      message: "Feed de publicaciones",
      page,
      total,
      pages: Math.ceil(total / itemsPerPage),
      itemsPerPage,
      following: myFollows.following,
      publications,
    });
  } catch (error) {
    console.log("Error en el feed:", error);
    return res.status(500).send({
      status: "error",
      message: "Error al obtener las publicaciones del feed",
    });
  }
};

//exportar acciones
module.exports = {
  pruebaPublication,
  savePublication,
  detail,
  remove,
  userPosts,
  upload,
  media,
  feed,
};
