
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();


/**
 * @swagger
 * tags:
 *   name: Autenticación
 *   description: Servicios para el acceso del administrador
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Iniciar sesión como administrador
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - correo
 *               - password
 *             properties:
 *               correo:
 *                 type: string
 *                 example: maria123@gmail.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: tu_contraseña
 *     responses:
 *       200:
 *         description: Inicio de sesión exitoso. Devuelve un token JWT.
 *       401:
 *         description: Correo o contraseña incorrectos.
 *       500:
 *         description: Falta configuración o ocurrió un error interno.
 */

router.post('/login', async (req, res) => {
  try {
    const { correo, password } = req.body;

    const emailAdmin = process.env.ADMIN_EMAIL;
    const passwordAdmin = process.env.ADMIN_PASSWORD;
    const jwtSecret = process.env.JWT_SECRET;

    console.log('Correo configurado:', emailAdmin);
    console.log('¿Contraseña configurada?:', Boolean(passwordAdmin));
    console.log('¿JWT configurado?:', Boolean(jwtSecret));

    console.log('Correo configurado:', emailAdmin);
    console.log('¿Hay contraseña configurada?:', Boolean(passwordAdmin));
    console.log('¿Hay secreto JWT configurado?:', Boolean(jwtSecret));

    if (!emailAdmin || !passwordAdmin || !jwtSecret) {
      return res.status(500).json({
        mensaje: 'Falta configurar el acceso del administrador.'
      });
    }

    if (
      typeof correo !== 'string' ||
      typeof password !== 'string' ||
      correo.trim().toLowerCase() !== emailAdmin.trim().toLowerCase() ||
      password !== passwordAdmin
    ) {
      console.log(
        '¿Coincide el correo?:',
        correo.trim().toLowerCase() === emailAdmin.trim().toLowerCase()
      );

      console.log(
        '¿Coincide la contraseña?:',
        password === passwordAdmin
      );
      return res.status(401).json({
        mensaje: 'Correo o contraseña incorrectos.'
      });
    }

    const token = jwt.sign(
      {
        rol: 'admin',
        correo: emailAdmin
      },
      jwtSecret,
      { expiresIn: '1h' }
    );

    return res.json({
      mensaje: 'Inicio de sesión exitoso.',
      token
    });
  } catch (error) {
    console.error('Error en el inicio de sesión:', error.message);

    return res.status(500).json({
      mensaje: 'No fue posible iniciar sesión.'
    });
  }
});

module.exports = router;
