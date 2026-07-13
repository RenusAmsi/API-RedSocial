# API Red Social

API REST para una red social desarrollada con Node.js, Express y MongoDB. Permite gestionar usuarios, publicaciones y relaciones de seguimiento, con autenticacion JWT y subida de archivos multimedia.

## Descripcion

Esta API proporciona el backend completo para una aplicacion de red social, incluyendo:

- Registro y autenticacion de usuarios con tokens JWT
- Perfiles de usuario con imagen de avatar
- Creacion, consulta y eliminacion de publicaciones con imagenes
- Sistema de seguimiento (seguir / dejar de seguir)
- Feed de publicaciones basado en los usuarios que sigues
- Paginacion en listados
- Subida y servido de archivos multimedia

## Tecnologias

- **Node.js** - Runtime de JavaScript
- **Express** - Framework web para Node.js
- **MongoDB** - Base de datos NoSQL
- **Mongoose** - ODM para MongoDB
- **JWT (jwt-simple)** - Autenticacion basada en tokens
- **bcrypt** - Cifrado de contrasenas
- **Multer** - Subida de archivos
- **mongoose-pagination** - Paginacion de resultados
- **CORS** - Habilitacion de cross-origin requests
- **validator** - Validacion de datos

## Estructura del proyecto

```
API-RedSocial/
├── controllers/        # Logica de negocio
│   ├── user.js
│   ├── publication.js
│   └── follow.js
├── models/             # Modelos de Mongoose
│   ├── user.js
│   ├── publication.js
│   └── follow.js
├── routes/             # Definicion de rutas
│   ├── user.js
│   ├── publication.js
│   └── follow.js
├── services/           # Servicios compartidos
│   ├── JWT.js
│   └── followService.js
├── middlewares/        # Middleware de autenticacion
│   └── auth.js
├── helpers/            # Utilidades de validacion
│   └── validate.js
├── database/           # Conexion a MongoDB
│   └── connection.js
├── uploads/            # Archivos subidos por usuarios
│   ├── avatars/
│   └── publications/
├── index.js            # Punto de entrada
└── package.json
```

## Requisitos previos

- Node.js (v18 o superior)
- MongoDB (v6 o superior) corriendo en `mongodb://localhost:27017`
