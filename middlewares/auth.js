const jwt = require("jwt-simple");
const moment = require("moment");

const libjwt = require("../services/JWT")
const secret = libjwt.secret;

//Funcion de autenticacion MIDDLEWARE
exports.auth = (req, res, next) => {
    //Comprobar si llega la cabecera de autorizacion    
     if (!req.headers.authorization) {
        return res.status(403).send({
            status: "error",
            message: "La peticion no tiene la cabecera de autenticacion"
        });
    }

    //limpiar el token y quitar comillas
    let token = req.headers.authorization.replace(/['"]+/g, '');
    //Decoficar el token JWT
    try {
        let payload = jwt.decode(token, secret);

        //Comprobar si el token ha expirado
        if (payload.exp <= moment().unix()) {
            return res.status(403).send({
                status: "error",
                message: "El token ha expirado"
            });
        }
        //agregar datos de usuario a la request
        req.user = payload;
        
    } catch (error) {
        return res.status(403).send({
            status: "error",
            message: "Token invalido",
            error
        });
    }
 

    //Pasar a la siguiente accion
    next();
}