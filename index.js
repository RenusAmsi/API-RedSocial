// Importar modulos necesarios
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const connection = require('./database/connection');


// Conexion a la base de datos
connection();
console.log('API de red social conectado ! ! !');

//Crear servidor node
const app = express();
const PORT = process.env.PORT || 3900;

// Configurar cors
app.use(cors());

// Convertir los datos del body a objetos js
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cargar configuracion de rutas
const UserRoutes = require('./routes/user');
const PublicationRoutes = require('./routes/publication');
const FollowRoutes = require('./routes/follow');

app.use('/api/user', UserRoutes);
app.use('/api/publication', PublicationRoutes);
app.use('/api/follow', FollowRoutes);


//ruta de prueba

app.get("/ruta-prueba", (req, res) => {
    return res.status(200).json(
        {
        "id" : 1,
        "nombre": "Ismael",
        "web": "socialwebMedia.com"
        });

})

// Poner server a escuchar peticiones http
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
