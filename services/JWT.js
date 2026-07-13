// importar dependencias
const jwt = require("jwt-simple");
const moment = require("moment");

//clave secreta 
const secret = "clave_secreta_REDSOCIAL_2026";
// Crear una funcion para generar token
const createToken = (user) => {
  //payload con la informacion del usuario
  const payload = {
    id: user._id,
    name: user.name,
    surname: user.surname,
    nickname: user.nickname,
    email: user.email,
    role: user.role,
    image: user.image,
    iat: moment().unix(),
    exp: moment().add(30, "days").unix()
  };
  // Devolver jwt token codificado
  return jwt.encode(payload, secret);
};

module.exports = {
  createToken,secret
};