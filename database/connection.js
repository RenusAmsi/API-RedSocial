const mongoose = require('mongoose');
const connection = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/red_social',{});
    console.log('Conexión a la base de datos exitosa de la red social');
  } catch (error) {
    console.error('Error al conectar a la base de datos:', error);
    throw error;
  } 
};

module.exports = connection;