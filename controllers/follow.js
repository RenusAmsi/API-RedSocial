const Follow = require("../models/follow");
const User = require("../models/user");

const mongoosePaginate = require("mongoose-pagination");

const  followService = require("../services/followService");

//acciones de prueba

const pruebaFollow = (req, res) => {
  res.status(200).send({
    message: "Mensaje enviado desde: controllers/follow.js",
  });
};

//Accion de guardar un follow (seguir a un usuario)
const saveFollow = async (req, res) => {
  //Conseguir datos del  body
  const params = req.body;

  //Sacar id del usuario identificado
  const identity = req.user;

  //Crear objeto con modelo follow
  let userToFollow = new Follow({
    user: identity.id,
    followed: params.followed,
  });

  // Antes de crear el objeto userToFollow
  const existingFollow = await Follow.findOne({
    user: identity.id,
    followed: params.followed,
  });

  if (existingFollow) {
    return res
      .status(400)
      .send({ status: "error", message: "Ya sigues a este usuario" });
  }

  //Guardar objeto en la base de datos
  try {
    const followStored = await userToFollow.save();

    if (!followStored) {
      return res.status(500).send({
        status: "error",
        message: "Error al guardar el follow en la base de datos",
      });
    }

    return res.status(200).send({
      status: "success",
      message: "Accion de guardar follow",
      identity: req.user,
      follow: followStored,
    });
  } catch (error) {
    return res.status(500).send({
      status: "error",
      message: "Error al guardar el follow",
    });
  }
};
//Accion de borrar un follow (dejar de seguir a un usuario)
const unfollow = async (req, res) => {
  // 1. Recoger el ID del usuario identificado (quien deja de seguir)
  const userId = req.user.id; // O ._id, según vimos en tu log

  // 2. Recoger el ID del usuario que se quiere dejar de seguir (desde la URL)
  const followedId = req.params.id;

  try {
    // 3. Buscar y eliminar el documento que coincida con ambos IDs
    const followDeleted = await Follow.findOneAndDelete({
      user: userId,
      followed: followedId,
    });

    // 4. Si no se encontró el documento para borrar
    if (!followDeleted) {
      return res.status(404).send({
        status: "error",
        message: "No se ha podido dejar de seguir o no seguías a este usuario",
      });
    }

    // 5. Respuesta de éxito
    return res.status(200).send({
      status: "success",
      message: "Has dejado de seguir al usuario correctamente",
    });
  } catch (error) {
    return res.status(500).send({
      status: "error",
      message: "Error al intentar dejar de seguir al usuario",
    });
  }
};
//Accion de listado de usuarios que estoy siguiendo
const followingUsers = async (req, res) => {
  //Sacar el id del usuario identificado
  let userId = req.user.id;
  
  //Comprobar si me llego el id por parametro en la url
  if (req.params.id && req.params.id != undefined) {
    userId = req.params.id;
  }
  
  //Comprobar si me llega la pagina,si no la pagina 1
  let page = 1;
  if (req.params.page) {
    page = req.params.page;
  }
  //Usuarios por pagina quiero mostrar
  const itemsPerPage = 5;
  //Find a follow, popular datos de los usuarios y paginar con mongoose paginate
  try {
    // 1. Obtenemos el total de registros por separado
    const total = await Follow.countDocuments({ user: userId });

    const follows = await Follow.find({ user: userId })
      .populate("followed","-password -role -__v -email")
      .paginate(page, itemsPerPage);

      let followUserIds = await followService.followUserIds(req.user.id);

    if (!follows || follows.length === 0) {
      return res.status(404).send({
        status: "error",
        message: "No sigue a ningún usuario",
      });
    }
    return res.status(200).send({
      status: "success",
      follows,
      page: parseInt(page),
      total,
      pages: Math.ceil(total / itemsPerPage),
      user_following: followUserIds.following,
      user_follow_me: followUserIds.followers,

    });
  } catch (error) {
    return res.status(500).send({
      status: "error",
      message: "Error al listar los usuarios que sigues",
      error : error.message,
    });
  }
  
};

//Accion de listado de usuarios que me siguen
const followedUsers = async (req, res) => {
   //Sacar el id del usuario identificado
  let userId = req.user.id;
  
  //Comprobar si me llego el id por parametro en la url
  if (req.params.id && req.params.id != undefined) {
    userId = req.params.id;
  }
  
  //Comprobar si me llega la pagina,si no la pagina 1
  let page = 1;
  if (req.params.page) {
    page = req.params.page;
  }
  //Usuarios por pagina quiero mostrar
  const itemsPerPage = 5;

  //Find a follow, popular datos de los usuarios y paginar con mongoose paginate
  try {
    // 1. Obtenemos el total de registros por separado
    const total = await Follow.countDocuments({ user: userId });

    const follows = await Follow.find({ followed: userId })
      .populate("user followed","-password -role -__v -email")
      .paginate(page, itemsPerPage);

    let followUserIds = await followService.followUserIds(req.user.id);

  
    return res.status(200).send({
      status: "success",
      follows,
      page: parseInt(page),
      total,
      pages: Math.ceil(total / itemsPerPage),
      user_following: followUserIds.following,
      user_follow_me: followUserIds.followers,

    });
  } catch (error) {
    return res.status(500).send({
      status: "error",
      message: "Error al listar los usuarios que sigues",
      error : error.message,
    });
  }
  
};

//exportar acciones
module.exports = {
  pruebaFollow,
  saveFollow,
  unfollow,
  followingUsers,
  followedUsers,
};
