const express = require('express');
const router = express.Router();

// Base de datos en memoria
let ordenes = [
  {
    id: 1,
    mesa_id: 2,
    mesero: 'Carlos Pérez',
    estado: 'en_preparacion',
    items: [
      { plato_id: 1, nombre_plato: 'Bandeja Paisa', cantidad: 2, precio_unitario: 28000 },
      { plato_id: 4, nombre_plato: 'Limonada de Coco', cantidad: 2, precio_unitario: 8000 }
    ],
    subtotal: 72000,
    impuesto: 13680,
    total: 85680,
    fecha_creacion: '2025-01-15T12:30:00Z',
    fecha_actualizacion: '2025-01-15T12:35:00Z'
  },
  {
    id: 2,
    mesa_id: 4,
    mesero: 'Laura Gómez',
    estado: 'lista',
    items: [
      { plato_id: 2, nombre_plato: 'Ajiaco Bogotano', cantidad: 1, precio_unitario: 22000 }
    ],
    subtotal: 22000,
    impuesto: 4180,
    total: 26180,
    fecha_creacion: '2025-01-15T13:00:00Z',
    fecha_actualizacion: '2025-01-15T13:20:00Z'
  }
];
let nextId = 3;

const ESTADOS_VALIDOS = ['pendiente', 'en_preparacion', 'lista', 'entregada', 'cancelada'];
const IVA = 0.19;

function calcularTotales(items) {
  const subtotal = items.reduce((sum, item) => sum + (item.precio_unitario * item.cantidad), 0);
  const impuesto = Math.round(subtotal * IVA);
  return { subtotal, impuesto, total: subtotal + impuesto };
}

// ─── GET /ordenes ─────────────────────────────────────────────────────────────
// Query params: ?estado=pendiente  ?mesa_id=2  ?mesero=Carlos  ?fecha=2025-01-15
router.get('/', (req, res) => {
  // Header para elegir formato de respuesta
  const formato = req.headers['x-formato-respuesta'] || 'completo';

  let resultado = [...ordenes];

  if (req.query.estado) {
    resultado = resultado.filter(o => o.estado === req.query.estado);
  }
  if (req.query.mesa_id) {
    resultado = resultado.filter(o => o.mesa_id === parseInt(req.query.mesa_id));
  }
  if (req.query.mesero) {
    const busqueda = req.query.mesero.toLowerCase();
    resultado = resultado.filter(o => o.mesero.toLowerCase().includes(busqueda));
  }
  if (req.query.fecha) {
    resultado = resultado.filter(o => o.fecha_creacion.startsWith(req.query.fecha));
  }

  // Formato resumido (solo información clave)
  if (formato === 'resumido') {
    resultado = resultado.map(o => ({
      id: o.id,
      mesa_id: o.mesa_id,
      mesero: o.mesero,
      estado: o.estado,
      total: o.total,
      cantidad_items: o.items.length
    }));
  }

  res.status(200).json({
    success: true,
    total: resultado.length,
    data: resultado
  });
});

// ─── GET /ordenes/:id ─────────────────────────────────────────────────────────
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const orden = ordenes.find(o => o.id === id);

  if (!orden) {
    return res.status(404).json({ success: false, mensaje: `Orden con id ${id} no encontrada` });
  }

  res.status(200).json({ success: true, data: orden });
});

// ─── POST /ordenes ────────────────────────────────────────────────────────────
router.post('/', (req, res) => {
  const { mesa_id, mesero, items } = req.body;

  // Validaciones
  if (!mesa_id || !mesero || !items) {
    return res.status(400).json({
      success: false,
      mensaje: 'Los campos mesa_id, mesero e items son obligatorios'
    });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      mensaje: 'items debe ser un arreglo con al menos un elemento'
    });
  }

  // Validar estructura de cada item
  for (const item of items) {
    if (!item.plato_id || !item.nombre_plato || !item.cantidad || !item.precio_unitario) {
      return res.status(400).json({
        success: false,
        mensaje: 'Cada item debe tener: plato_id, nombre_plato, cantidad y precio_unitario'
      });
    }
  }

  const { subtotal, impuesto, total } = calcularTotales(items);
  const ahora = new Date().toISOString();

  const nuevaOrden = {
    id: nextId++,
    mesa_id,
    mesero,
    estado: 'pendiente',
    items,
    subtotal,
    impuesto,
    total,
    fecha_creacion: ahora,
    fecha_actualizacion: ahora
  };

  ordenes.push(nuevaOrden);
  res.status(201).json({
    success: true,
    mensaje: 'Orden creada exitosamente',
    data: nuevaOrden
  });
});

// ─── PUT /ordenes/:id ─────────────────────────────────────────────────────────
router.put('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = ordenes.findIndex(o => o.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, mensaje: `Orden con id ${id} no encontrada` });
  }

  // No se puede modificar una orden cancelada o ya entregada
  if (['cancelada', 'entregada'].includes(ordenes[index].estado)) {
    return res.status(409).json({
      success: false,
      mensaje: `No se puede modificar una orden en estado '${ordenes[index].estado}'`
    });
  }

  const { estado, items, mesero } = req.body;

  if (estado && !ESTADOS_VALIDOS.includes(estado)) {
    return res.status(400).json({
      success: false,
      mensaje: `Estado inválido. Valores permitidos: ${ESTADOS_VALIDOS.join(', ')}`
    });
  }

  let totales = {};
  const nuevosItems = items ?? ordenes[index].items;
  if (items) {
    totales = calcularTotales(nuevosItems);
  }

  ordenes[index] = {
    ...ordenes[index],
    estado:              estado ?? ordenes[index].estado,
    mesero:              mesero ?? ordenes[index].mesero,
    items:               nuevosItems,
    subtotal:            totales.subtotal ?? ordenes[index].subtotal,
    impuesto:            totales.impuesto ?? ordenes[index].impuesto,
    total:               totales.total    ?? ordenes[index].total,
    fecha_actualizacion: new Date().toISOString()
  };

  res.status(200).json({
    success: true,
    mensaje: 'Orden actualizada exitosamente',
    data: ordenes[index]
  });
});

// ─── DELETE /ordenes/:id ──────────────────────────────────────────────────────
router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = ordenes.findIndex(o => o.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, mensaje: `Orden con id ${id} no encontrada` });
  }

  // Solo se puede eliminar si está cancelada o pendiente
  if (!['cancelada', 'pendiente'].includes(ordenes[index].estado)) {
    return res.status(409).json({
      success: false,
      mensaje: `Solo se pueden eliminar órdenes en estado 'pendiente' o 'cancelada'. Estado actual: '${ordenes[index].estado}'`
    });
  }

  const eliminada = ordenes.splice(index, 1)[0];
  res.status(200).json({
    success: true,
    mensaje: 'Orden eliminada exitosamente',
    data: eliminada
  });
});

module.exports = router;
