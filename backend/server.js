require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const rutasProductos = require('./routes/productos');
const rutasPedidos = require('./routes/pedidos');
const rutasAuth = require('./routes/auth');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/productos', rutasProductos);
app.use('/api/pedidos', rutasPedidos);
app.use('/api/auth', rutasAuth);

// Ruta para comprobar que la API funciona
app.get('/api/estado', (req, res) => {
  res.json({
    mensaje: 'Backend de OutfitYa funcionando correctamente',
    estado: 'OK'
  });
});

// Conexión con MongoDB Atlas
async function iniciarServidor() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('Falta configurar MONGODB_URI en el archivo .env');
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log('Conexión con MongoDB Atlas exitosa');

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`Servidor de OutfitYa disponible en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Error al iniciar el backend:', error.message);
    process.exit(1);
  }
}

iniciarServidor();
