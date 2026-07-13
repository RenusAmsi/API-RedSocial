//Importar dependencias y modulos
const bcrypt = require("bcrypt");
const mongoosePaginate = require("mongoose-pagination");
const fs = require("fs");
const path = require("path");

//Importar modelos
const Follow = require("../models/follow");
const Publication = require("../models/publication");
const User = require("../models/user");

//Importar servicios
const jwt = require("../services/JWT");
const followService = require("../services/followService");
const validate = require("../helpers/validate");

//acciones de prueba
const pruebaUser = (req, res) => {
  res.status(200).send({
    message: "Mensaje enviado desde: controllers/user.js",
    usuario: req.user,
  });
};

const register = async (req, res) => {
  // 1. Añadimos async
  let params = req.body;

  if (
    !params.name ||
    !params.surname ||
    !params.nickname ||
    !params.email ||
    !params.password
  ) {
    return res.status(400).send({
      status: "error",
      message: "Faltan datos por enviar",
    });
  }

  //Validacion avanzada
  try {
    validate(params);
  } catch (error) {
    return res.status(400).semd({
      status: "erorr",
      message: "Validación no superada",
    });
  }

  try {
    // 2. Usamos await en lugar de .exec((err, users) => ...)
    const users = await User.find({
      $or: [
        { email: params.email.toLowerCase() },
        { nickname: params.nickname.toLowerCase() },
      ],
    }).exec();

    if (users && users.length >= 1) {
      return res.status(200).send({
        status: "success",
        message: "El usuario ya existe",
      });
    }

    // 3. Cifrar contraseña (usando await)
    const salt = await bcrypt.genSalt(10);
    const hashedPwd = await bcrypt.hash(params.password, salt);

    // Crear objeto y asignar contraseña cifrada
    let userToSave = new User(params);
    userToSave.password = hashedPwd;

    // 4. Guardar en la base de datos
    const userStored = await userToSave.save();

    return res.status(200).json({
      status: "success",
      message: "Usuario registrado correctamente",
      user: userStored,
    });
  } catch (error) {
    return res.status(500).send({
      status: "error",
      message: "Error en la petición o al guardar el usuario",
    });
  }
};

const login = async (req, res) => {
  // 1. Recoger parámetros body
  let params = req.body;

  if (!params.email || !params.password) {
    return res.status(400).send({
      status: "error",
      message: "Faltan datos por enviar",
    });
  }

  try {
    // 2. Buscar en la bbdd si existe el usuario (Usando await)
    const userStored = await User.findOne({
      email: params.email.toLowerCase(),
    });

    if (!userStored) {
      return res.status(404).send({
        status: "error",
        message: "Usuario no encontrado",
      });
    }

    // 3. Comprobar su contraseña (bcrypt)
    // Comparar la contraseña que llega por body con la de la BBDD
    const pwdMatch = await bcrypt.compare(params.password, userStored.password);

    if (!pwdMatch) {
      return res.status(400).send({
        status: "error",
        message: "Contraseña incorrecta",
      });
    }

    //Conseguir Token JWT
    const token = jwt.createToken(userStored);

    // 4. Devolver respuesta exitosa (Aquí ya podrías generar el Token después)
    return res.status(200).send({
      status: "success",
      message: "Login correcto",
      userStored,
      // id: userStored._id,
      // name: userStored.name,
      // nickname: userStored.nickname,
      token,
    });
  } catch (error) {
    return res.status(500).send({
      status: "error",
      message: "Error en el servidor durante el login",
    });
  }
};

const profile = async (req, res) => {
  // 1. Recibir el parámetro del id de usuario por la url
  const userId = req.params.id;

  try {
    // 2. Consulta para sacar los datos del usuario (usando await)
    // .select() permite excluir campos poniendo un 0 o incluirlos con un 1
    const user = await User.findById(userId)
      .select({ password: 0, role: 0, __v: 0 })
      .exec();

    // 3. Comprobar si el usuario existe
    if (!user) {
      return res.status(404).send({
        status: "error",
        message: "El usuario no existe",
      });
    }

    const followInfo = await followService.followThisUser(req.user.id, userId);

    // 2. CONVERTIR A OBJETO PLANO (Crucial para evitar el error 500)
    let userProfile = user.toObject();

    userProfile.following = followInfo.following;
    userProfile.followers = followInfo.followers;

    // 4. Devolver resultado
    return res.status(200).send({
      status: "success",
      user: userProfile,
      following: followInfo.following,
      followers: followInfo.followers,
    });
  } catch (error) {
    console.log("EL ERROR REAL ES:", error);
    // Si el ID no tiene un formato válido de MongoDB, saltará aquí
    return res.status(500).send({
      status: "error",
      message: "Error al obtener el perfil o ID inválido",
    });
  }
};

const list = async (req, res) => {
  // 1. Controlar en qué página estamos
  let page = req.params.page ? parseInt(req.params.page) : 1;
  let itemsPerPage = 5; // Ponemos 5 para que se vea la paginación

  try {
    // 2. Calcular el total de usuarios (para saber cuántas páginas hay)
    const total = await User.countDocuments();

    // 3. Consulta paginada
    // skip: salta los elementos de páginas anteriores
    // limit: trae solo la cantidad deseada
    const users = await User.find()
      .sort("_id")
      .skip((page - 1) * itemsPerPage)
      .limit(itemsPerPage)
      .select("-password  -email -role -__v") // Excluimos datos sensibles
      .exec();

    if (!users || users.length === 0) {
      return res.status(404).send({
        status: "error",
        message: "No hay usuarios disponibles",
      });
    }

    // 3. Obtener los arrays de seguimiento (quién sigo y quién me sigue)
    // Usamos followUserIds porque nos trae las listas completas de una vez
    const followInfo = await followService.followUserIds(req.user.id);

    // 4. Devolver resultado
    return res.status(200).send({
      status: "success",
      users,
      page,
      itemsPerPage,
      total,
      pages: Math.ceil(total / itemsPerPage),
      user_following: followInfo.following,
      user_follow_me: followInfo.followers,
    });
  } catch (error) {
    console.log("EL ERROR REAL ES:", error);
    return res.status(500).send({
      status: "error",
      message: "Error en la petición de usuarios",
    });
  }
};

const update = async (req, res) => {
  // Recoger datos del usuario (userIdentity viene del middleware auth)
  const userIdentity = req.user;
  let userToUpdate = req.body;

  // Eliminar campos que no queremos que se actualicen por aquí
  delete userToUpdate.iat;
  delete userToUpdate.exp;
  delete userToUpdate.role;
  delete userToUpdate.image;

  try {
    // 1. Comprobar si el email o nickname ya están pillados por OTRO usuario
    const users = await User.find({
      $or: [
        { email: userToUpdate.email?.toLowerCase() },
        { nickname: userToUpdate.nickname?.toLowerCase() },
      ],
    }).exec();

    let userIsset = false;
    users.forEach((user) => {
      // Si el ID encontrado es distinto al del usuario que está logueado...
      if (user && user._id.toString() !== userIdentity.id) userIsset = true;
    });

    if (userIsset) {
      return res.status(200).send({
        status: "success",
        message: "El email o el nickname ya están en uso por otro usuario",
      });
    }

    // 2. Cifrar la contraseña si es que la está cambiando
    if (userToUpdate.password) {
      const salt = await bcrypt.genSalt(10);
      userToUpdate.password = await bcrypt.hash(userToUpdate.password, salt);
    } else {
      // Importante: si no viene password, eliminar el campo para no sobreescribir con null/vacío
      delete userToUpdate.password;
    }

    // 3. Buscar y actualizar
    // Usamos findByIdAndUpdate directamente con el ID
    const userUpdated = await User.findByIdAndUpdate(
      userIdentity.id, // Solo el ID
      userToUpdate, // Los datos nuevos
      { new: true }, // Para que devuelva el objeto ya actualizado
    );

    if (!userUpdated) {
      return res.status(404).send({
        status: "error",
        message: "Usuario no encontrado",
      });
    }

    // 4. Devolver respuesta
    return res.status(200).send({
      status: "success",
      message: "Usuario actualizado correctamente",
      user: userUpdated,
    });
  } catch (error) {
    console.log(error); // Para que veas el error real en la consola de la terminal
    return res.status(500).send({
      status: "error",
      message: "Error técnico en el servidor al actualizar",
    });
  }
};

const upload = async (req, res) => {
  // 1. Recoger el fichero de imagen y comprobar si existe
  if (!req.file) {
    return res.status(400).send({
      status: "error",
      message: "No se ha subido ninguna imagen",
    });
  }

  // 2. Conseguir el nombre y la extensión
  let image = req.file.originalname;
  const imageSplit = image.split(".");
  const extension = imageSplit[imageSplit.length - 1].toLowerCase(); // Usamos el último elemento por si hay puntos en el nombre

  // 3. Comprobar extensión
  const validExtensions = ["png", "jpg", "jpeg", "gif"];

  if (!validExtensions.includes(extension)) {
    const filePath = req.file.path;

    // Borrar el archivo físicamente si la extensión no vale
    fs.unlinkSync(filePath);

    return res.status(400).send({
      status: "error",
      message: "La extensión del archivo no es válida",
    });
  }

  try {
    // 4. Guardar imagen en la base de datos (Usando await)
    const userUpdated = await User.findOneAndUpdate(
      { _id: req.user.id },
      { image: req.file.filename },
      { new: true },
    ).exec();

    if (!userUpdated) {
      return res.status(404).send({
        status: "error",
        message: "Usuario no encontrado",
      });
    }

    // 5. Devolver respuesta exitosa
    return res.status(200).send({
      status: "success",
      user: userUpdated,
      file: req.file,
    });
  } catch (error) {
    // Si falla la DB, también sería buena idea borrar la imagen que se acaba de subir
    if (req.file) fs.unlinkSync(req.file.path);

    return res.status(500).send({
      status: "error",
      message: "Error al guardar la imagen en la base de datos",
    });
  }
};

const avatar = async (req, res) => {
  //Sacar el parametro de la url
  const file = req.params.file;

  //montar el path real de la imagen
  const filePath = "./uploads/avatars/" + file;
  //Comprobar que existe
  fs.stat(filePath, (err, exists) => {
    if (!exists) {
      return res.status(404).send({
        status: "error",
        message: "La imagen no existe",
      });
    }

    return res.sendFile(path.resolve(filePath));
  });
};

const counters = async (req, res) => {
  try {
    let userId = req.params.id || req.user.id;
    const following = await Follow.countDocuments({ user: userId });
    const followers = await Follow.countDocuments({ followed: userId });
    const publications = await Publication.countDocuments({ user: userId });
    return res.status(200).send({
      status: "success",
      ID_usuario: userId,
      following: following,
      followers: followers,
      publications: publications,
    });
  } catch (error) {
    return res.status(500).send({
      status: "error",
      message: "Error al contar los datos",
      error: error.message,
    });
  }
};

//exportar acciones
module.exports = {
  pruebaUser,
  register,
  login,
  profile,
  list,
  update,
  upload,
  avatar,
  counters,
};
