const express = require('express');
const router = express.Router();

// Base de datos en memoria
let platos = [
  { id: 1, nombre: 'Bandeja Paisa',    categoria: 'plato_fuerte', precio: 28000, disponible: true,  descripcion: 'Frijoles, chicharrón, arroz, huevo, aguacate y chorizo' },
  { id: 2, nombre: 'Ajiaco Bogotano',  categoria: 'sopa',         precio: 22000, disponible: true,  descripcion: 'Sopa de papas con pollo, mazorca y guascas' },
  { id: 3, nombre: 'Churrasco',        categoria: 'plato_fuerte', precio: 45000, disponible: false, descripcion: 'Lomo de res a la parrilla con papas y ensalada' },
  { id: 4, nombre: 'Limonada de Coco', categoria: 'bebida',       precio: 8000,  disponible: true,  descripcion: 'Limonada natural con leche de coco' },
];
let nextId = 5;

// ─── GET /platos ──────────────────────────────────────────────────────────────
// Query params opcionales: ?categoria=sopa  ?disponible=true  ?precio_max=30000
router.get('/', (req, res) => {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey) {
    return res.status(401).json({ success: false, mensaje: 'Header x-api-key es requerido' });
  }

  let resultado = [...platos];

  // Filtro por categoría
  if (req.query.categoria) {
    resultado = resultado.filter(p => p.categoria === req.query.categoria);
  }
  // Filtro por disponibilidad
  if (req.query.disponible !== undefined) {
    const disponible = req.query.disponible === 'true';
    resultado = resultado.filter(p => p.disponible === disponible);
  }
  // Filtro por precio máximo
  if (req.query.precio_max) {
    const max = parseFloat(req.query.precio_max);
    resultado = resultado.filter(p => p.precio <= max);
  }

  res.status(200).json({
    success: true,
    total: resultado.length,
    data: resultado
  });
});

// ─── GET /platos/:id ──────────────────────────────────────────────────────────
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const plato = platos.find(p => p.id === id);

  if (!plato) {
    return res.status(404).json({ success: false, mensaje: `Plato con id ${id} no encontrado` });
  }

  res.status(200).json({ success: true, data: plato });
});

// ─── POST /platos ─────────────────────────────────────────────────────────────
router.post('/', (req, res) => {
  const { nombre, categoria, precio, descripcion } = req.body;

  // Validaciones
  if (!nombre || !categoria || precio === undefined) {
    return res.status(400).json({
      success: false,
      mensaje: 'Los campos nombre, categoria y precio son obligatorios'
    });
  }
  if (typeof precio !== 'number' || precio <= 0) {
    return res.status(400).json({ success: false, mensaje: 'El precio debe ser un número positivo' });
  }

  const nuevoPlato = {
    id: nextId++,
    nombre,
    categoria,
    precio,
    disponible: true,
    descripcion: descripcion || ''
  };

  platos.push(nuevoPlato);
  res.status(201).json({ success: true, mensaje: 'Plato creado exitosamente', data: nuevoPlato });
});

// ─── PUT /platos/:id ──────────────────────────────────────────────────────────
router.put('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = platos.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, mensaje: `Plato con id ${id} no encontrado` });
  }

  const { nombre, categoria, precio, disponible, descripcion } = req.body;

  if (precio !== undefined && (typeof precio !== 'number' || precio <= 0)) {
    return res.status(400).json({ success: false, mensaje: 'El precio debe ser un número positivo' });
  }

  platos[index] = {
    ...platos[index],
    nombre:      nombre      ?? platos[index].nombre,
    categoria:   categoria   ?? platos[index].categoria,
    precio:      precio      ?? platos[index].precio,
    disponible:  disponible  ?? platos[index].disponible,
    descripcion: descripcion ?? platos[index].descripcion
  };

  res.status(200).json({ success: true, mensaje: 'Plato actualizado exitosamente', data: platos[index] });
});

// ─── DELETE /platos/:id ───────────────────────────────────────────────────────
router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = platos.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, mensaje: `Plato con id ${id} no encontrado` });
  }

  const eliminado = platos.splice(index, 1)[0];
  res.status(200).json({ success: true, mensaje: 'Plato eliminado exitosamente', data: eliminado });
});

module.exports = router;
