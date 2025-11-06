const express = require('express');
const router = express.Router();

// Importamos nuestra "base de datos"
const { productos } = require('../db.js');

// --- DEFINIMOS LOS ENDPOINTS DE LA CONSIGNA ---

// Endpoint 1: GET /api/productos
// Devuelve el listado completo de productos [cite: 1112]
router.get('/', (req, res) => {
    res.json(productos);
});

// Endpoint 2: GET /api/productos/:id
// Devuelve un solo producto por su ID [cite: 1120]
router.get('/:id', (req, res) => {
    const idBuscado = parseInt(req.params.id);
    const producto = productos.find(p => p.id === idBuscado);

    if (producto) {
        res.json(producto);
    } else {
        // Si no lo encuentra, devuelve error 404 [cite: 1121]
        res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
});

module.exports = router;