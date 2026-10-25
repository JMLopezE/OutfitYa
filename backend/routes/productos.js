
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Producto = require('../models/Producto');


/**
 * @swagger
 * tags:
 *   name: Productos
 *   description: Servicios para administrar el catálogo de OutfitYa
 */

/**
 * @swagger
 * /api/productos:
 *   get:
 *     summary: Consultar todos los productos
 *     tags: [Productos]
 *     responses:
 *       200:
 *         description: Lista de productos consultada correctamente
 *       500:
 *         description: Error al consultar los productos
 */


// Consultar todos los productos
router.get('/', async (req, res) => {
  try {
    const productos = await Producto.find().sort({ createdAt: -1 });
    res.status(200).json(productos);
  } catch (error) {
    res.status(500).json({
      mensaje: 'Error al consultar los productos',
      error: error.message
    });
  }
});

// Consultar un producto por su ID

/**
 * @swagger
 * /api/productos/{id}:
 *   get:
 *     summary: Consultar un producto por su ID
 *     tags: [Productos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Identificador del producto en MongoDB
 *     responses:
 *       200:
 *         description: Producto encontrado
 *       400:
 *         description: Identificador no válido
 *       404:
 *         description: Producto no encontrado
 */

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        mensaje: 'El identificador del producto no es válido'
      });
    }

    const producto = await Producto.findById(id);

    if (!producto) {
      return res.status(404).json({
        mensaje: 'Producto no encontrado'
      });
    }

    res.status(200).json(producto);
  } catch (error) {
    res.status(500).json({
      mensaje: 'Error al consultar el producto',
      error: error.message
    });
  }
});

// Registrar un producto

/**
 * @swagger
 * /api/productos:
 *   post:
 *     summary: Registrar un producto
 *     tags: [Productos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - categoria
 *               - precio
 *               - imagen
 *               - descripcion
 *               - tallas
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: Blusa casual
 *               categoria:
 *                 type: string
 *                 example: Blusas
 *               precio:
 *                 type: number
 *                 example: 59900
 *               imagen:
 *                 type: string
 *                 example: https://ejemplo.com/blusa.jpg
 *               descripcion:
 *                 type: string
 *                 example: Blusa casual para mujer
 *               tallas:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["S", "M", "L"]
 *     responses:
 *       201:
 *         description: Producto registrado correctamente
 *       400:
 *         description: No se pudo registrar el producto
 */

router.post('/', async (req, res) => {
  try {
    const nuevoProducto = new Producto(req.body);
    const productoGuardado = await nuevoProducto.save();

    res.status(201).json({
      mensaje: 'Producto registrado correctamente',
      producto: productoGuardado
    });
  } catch (error) {
    res.status(400).json({
      mensaje: 'No se pudo registrar el producto',
      error: error.message
    });
  }
});

// Actualizar un producto

/**
 * @swagger
 * /api/productos/{id}:
 *   put:
 *     summary: Actualizar un producto existente
 *     tags: [Productos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Identificador del producto
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *               categoria:
 *                 type: string
 *               precio:
 *                 type: number
 *               imagen:
 *                 type: string
 *               descripcion:
 *                 type: string
 *               tallas:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Producto actualizado correctamente
 *       400:
 *         description: Datos o identificador no válidos
 *       404:
 *         description: Producto no encontrado
 */

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        mensaje: 'El identificador del producto no es válido'
      });
    }

    const productoActualizado = await Producto.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!productoActualizado) {
      return res.status(404).json({
        mensaje: 'Producto no encontrado'
      });
    }

    res.status(200).json({
      mensaje: 'Producto actualizado correctamente',
      producto: productoActualizado
    });
  } catch (error) {
    res.status(400).json({
      mensaje: 'No se pudo actualizar el producto',
      error: error.message
    });
  }
});

// Eliminar un producto

/**
 * @swagger
 * /api/productos/{id}:
 *   delete:
 *     summary: Eliminar un producto
 *     tags: [Productos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Identificador del producto
 *     responses:
 *       200:
 *         description: Producto eliminado correctamente
 *       400:
 *         description: Identificador no válido
 *       404:
 *         description: Producto no encontrado
 */

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        mensaje: 'El identificador del producto no es válido'
      });
    }

    const productoEliminado = await Producto.findByIdAndDelete(id);

    if (!productoEliminado) {
      return res.status(404).json({
        mensaje: 'Producto no encontrado'
      });
    }

    res.status(200).json({
      mensaje: 'Producto eliminado correctamente',
      producto: productoEliminado
    });
  } catch (error) {
    res.status(500).json({
      mensaje: 'Error al eliminar el producto',
      error: error.message
    });
  }
});

module.exports = router;
