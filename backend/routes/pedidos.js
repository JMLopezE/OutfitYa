
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');
const verificarAdmin = require('../middleware/auth');

// Registrar un pedido

/**
 * @swagger
 * tags:
 *   name: Pedidos
 *   description: Servicios para gestionar los pedidos de OutfitYa
 */

/**
 * @swagger
 * /api/pedidos:
 *   post:
 *     summary: Registrar un pedido
 *     tags: [Pedidos]
 *     description: Registra una compra, valida los productos y las tallas, y calcula el total.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - cliente
 *               - productos
 *             properties:
 *               cliente:
 *                 type: object
 *                 required:
 *                   - nombre
 *                   - correo
 *                   - telefono
 *                   - direccion
 *                 properties:
 *                   nombre:
 *                     type: string
 *                     example: Ana Pérez
 *                   correo:
 *                     type: string
 *                     example: ana@correo.com
 *                   telefono:
 *                     type: string
 *                     example: "3001234567"
 *                   direccion:
 *                     type: string
 *                     example: Carrera 10 # 20-30
 *               productos:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productoId
 *                     - talla
 *                     - cantidad
 *                   properties:
 *                     productoId:
 *                       type: string
 *                       description: ID de un producto existente en MongoDB
 *                     talla:
 *                       type: string
 *                       example: M
 *                     cantidad:
 *                       type: integer
 *                       minimum: 1
 *                       maximum: 100
 *                       example: 2
 *     responses:
 *       201:
 *         description: Pedido registrado correctamente
 *       400:
 *         description: Datos del cliente o productos inválidos
 *       404:
 *         description: Uno de los productos no está disponible
 *       500:
 *         description: Error al registrar el pedido
 */

router.post('/', async (req, res) => {
  try {
    const { cliente, productos } = req.body;

    // Validar los datos del cliente
    if (
      !cliente ||
      !cliente.nombre?.trim() ||
      !cliente.correo?.trim() ||
      !cliente.telefono?.trim() ||
      !cliente.direccion?.trim()
    ) {
      return res.status(400).json({
        mensaje: 'Debes completar todos los datos del cliente.'
      });
    }

    if (!Array.isArray(productos) || productos.length === 0) {
      return res.status(400).json({
        mensaje: 'El pedido debe contener al menos un producto.'
      });
    }

    let total = 0;
    const productosPedido = [];

    for (const item of productos) {
      const { productoId, talla, cantidad } = item;

      if (
        !mongoose.isValidObjectId(productoId) ||
        typeof talla !== 'string' ||
        !talla.trim() ||
        !Number.isSafeInteger(cantidad) ||
        cantidad < 1 ||
        cantidad > 100
      ) {
        return res.status(400).json({
          mensaje: 'Hay un producto con datos inválidos.'
        });
      }

      const producto = await Producto.findById(productoId);

      if (!producto) {
        return res.status(404).json({
          mensaje: 'Uno de los productos ya no está disponible.'
        });
      }

      if (
        !Array.isArray(producto.tallas) ||
        !producto.tallas.includes(talla)
      ) {
        return res.status(400).json({
          mensaje: `La talla seleccionada no está disponible para ${producto.nombre}.`
        });
      }

      const precio = Number(producto.precio);

      if (!Number.isFinite(precio) || precio < 0) {
        return res.status(400).json({
          mensaje: 'El precio de un producto no es válido.'
        });
      }

      total += precio * cantidad;

      productosPedido.push({
        productoId: producto._id,
        nombre: producto.nombre,
        talla,
        cantidad,
        precio
      });
    }

    if (!Number.isFinite(total)) {
      return res.status(400).json({
        mensaje: 'No fue posible calcular el total del pedido.'
      });
    }

    const nuevoPedido = new Pedido({
      cliente: {
        nombre: cliente.nombre.trim(),
        correo: cliente.correo.trim(),
        telefono: cliente.telefono.trim(),
        direccion: cliente.direccion.trim()
      },
      productos: productosPedido,
      total,
      estado: 'pendiente'
    });

    const pedidoGuardado = await nuevoPedido.save();

    return res.status(201).json({
      mensaje: 'Pedido registrado correctamente.',
      pedido: pedidoGuardado
    });
  } catch (error) {
    console.error('Error al registrar el pedido:', error.message);

    return res.status(500).json({
      mensaje: 'No fue posible registrar el pedido.'
    });
  }
});


/* Consultar todos los pedidos registrados */

/**
 * @swagger
 * /api/pedidos:
 *   get:
 *     summary: Consultar todos los pedidos
 *     tags: [Pedidos]
 *     security:
 *       - bearerAuth: []
 *     description: Consulta los pedidos ordenados del más reciente al más antiguo. Requiere autorización de administrador.
 *     responses:
 *       200:
 *         description: Lista de pedidos consultada correctamente
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado
 *       500:
 *         description: Error al consultar los pedidos
 */

router.get('/', verificarAdmin, async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .sort({ createdAt: -1 });

    res.json(pedidos);
  } catch (error) {
    console.error('Error al consultar pedidos:', error.message);

    res.status(500).json({
      mensaje: 'No fue posible consultar los pedidos.'
    });
  }
});


/* Actualizar el estado de un pedido */

/**
 * @swagger
 * /api/pedidos/{id}/estado:
 *   patch:
 *     summary: Actualizar el estado de un pedido
 *     tags: [Pedidos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Identificador del pedido en MongoDB
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - estado
 *             properties:
 *               estado:
 *                 type: string
 *                 enum:
 *                   - pendiente
 *                   - confirmado
 *                   - enviado
 *                   - entregado
 *                   - cancelado
 *                 example: confirmado
 *     responses:
 *       200:
 *         description: Estado del pedido actualizado correctamente
 *       400:
 *         description: Identificador o estado inválido
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado
 *       404:
 *         description: Pedido no encontrado
 *       500:
 *         description: Error al actualizar el pedido
 */

router.patch('/:id/estado', verificarAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    const estadosPermitidos = [
      'pendiente',
      'confirmado',
      'enviado',
      'entregado',
      'cancelado'
    ];

    if (!require('mongoose').isValidObjectId(id)) {
      return res.status(400).json({
        mensaje: 'El identificador del pedido no es válido.'
      });
    }

    if (!estadosPermitidos.includes(estado)) {
      return res.status(400).json({
        mensaje: 'El estado indicado no es válido.'
      });
    }

    const pedidoActualizado = await Pedido.findByIdAndUpdate(
      id,
      { $set: { estado } },
      { new: true, runValidators: true }
    );

    if (!pedidoActualizado) {
      return res.status(404).json({
        mensaje: 'No se encontró el pedido.'
      });
    }

    res.json({
      mensaje: 'Estado del pedido actualizado correctamente.',
      pedido: pedidoActualizado
    });
  } catch (error) {
    console.error('Error al actualizar el pedido:', error.message);

    res.status(500).json({
      mensaje: 'No fue posible actualizar el estado del pedido.'
    });
  }
});


module.exports = router;
