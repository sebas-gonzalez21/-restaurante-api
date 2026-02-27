const express = require('express');
const router = express.Router();

// Base de datos en memoria
let mesas = [
  { id: 1, numero: 1, capacidad: 2, ubicacion: 'interior', estado: 'disponible', piso: 1 },
  { id: 2, numero: 2, capacidad: 4, ubicacion: 'interior', estado: 'ocupada',    piso: 1 },
  { id: 3, numero: 3, capacidad: 6, ubicacion: 'terraza',  estado: 'disponible', piso: 1 },
  { id: 4, numero: 4, capacidad: 4, ubicacion: 'terraza',  estado: 'reservada',  piso: 1 },
  { id: 5, numero: 5, capacidad: 8, ubicacion: 'salon_vip',estado: 'disponible', piso: 2 },
];
let nextId = 6;

const ESTADOS_VALIDOS   = ['disponible', 'ocupada', 'reservada', 'mantenimiento'];
const UBICACIONES_VALIDAS = ['interior', 'terraza', 'salon_vip', 'barra'];

// ─── GET /mesas ───────────────────────────────────────────────────────────────
// Query params: ?estado=disponible  ?ubicacion=terraza  ?capacidad_min=4  ?piso=1
router.get('/', (req, res) => {
  let resultado = [...mesas];

  if (req.query.estado) {
    resultado = resultado.filter(m => m.estado === req.query.estado);
  }
  if (req.query.ubicacion) {
    resultado = resultado.filter(m => m.ubicacion === req.query.ubicacion);
  }
  if (req.query.capacidad_min) {
    const min = parseInt(req.query.capacidad_min);
    resultado = resultado.filter(m => m.capacidad >= min);
  }
  if (req.query.piso) {
    resultado = resultado.filter(m => m.piso === parseInt(req.query.piso));
  }

  // Header para obtener solo el resumen de disponibilidad
  const soloResumen = req.headers['x-solo-resumen'] === 'true';
  if (soloResumen) {
    const resumen = {
      total:        mesas.length,
      disponibles:  mesas.filter(m => m.estado === 'disponible').length,
      ocupadas:     mesas.filter(m => m.estado === 'ocupada').length,
      reservadas:   mesas.filter(m => m.estado === 'reservada').length,
      mantenimiento:mesas.filter(m => m.estado === 'mantenimiento').length
    };
    return res.status(200).json({ success: true, resumen });
  }

  res.status(200).json({
    success: true,
    total: resultado.length,
    data: resultado
  });
});

// ─── GET /mesas/:id ───────────────────────────────────────────────────────────
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const mesa = mesas.find(m => m.id === id);

  if (!mesa) {
    return res.status(404).json({ success: false, mensaje: `Mesa con id ${id} no encontrada` });
  }

  res.status(200).json({ success: true, data: mesa });
});

// ─── POST /mesas ──────────────────────────────────────────────────────────────
router.post('/', (req, res) => {
  const { numero, capacidad, ubicacion, piso } = req.body;

  if (!numero || !capacidad || !ubicacion) {
    return res.status(400).json({
      success: false,
      mensaje: 'Los campos numero, capacidad y ubicacion son obligatorios'
    });
  }
  if (!UBICACIONES_VALIDAS.includes(ubicacion)) {
    return res.status(400).json({
      success: false,
      mensaje: `Ubicación inválida. Valores permitidos: ${UBICACIONES_VALIDAS.join(', ')}`
    });
  }
  const mesaExistente = mesas.find(m => m.numero === numero);
  if (mesaExistente) {
    return res.status(409).json({
      success: false,
      mensaje: `Ya existe la mesa número ${numero}`
    });
  }

  const nuevaMesa = {
    id: nextId++,
    numero,
    capacidad,
    ubicacion,
    estado: 'disponible',
    piso: piso || 1
  };

  mesas.push(nuevaMesa);
  res.status(201).json({ success: true, mensaje: 'Mesa creada exitosamente', data: nuevaMesa });
});

// ─── PUT /mesas/:id ───────────────────────────────────────────────────────────
router.put('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = mesas.findIndex(m => m.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, mensaje: `Mesa con id ${id} no encontrada` });
  }

  const { numero, capacidad, ubicacion, estado, piso } = req.body;

  if (estado && !ESTADOS_VALIDOS.includes(estado)) {
    return res.status(400).json({
      success: false,
      mensaje: `Estado inválido. Valores permitidos: ${ESTADOS_VALIDOS.join(', ')}`
    });
  }
  if (ubicacion && !UBICACIONES_VALIDAS.includes(ubicacion)) {
    return res.status(400).json({
      success: false,
      mensaje: `Ubicación inválida. Valores permitidos: ${UBICACIONES_VALIDAS.join(', ')}`
    });
  }

  mesas[index] = {
    ...mesas[index],
    numero:    numero    ?? mesas[index].numero,
    capacidad: capacidad ?? mesas[index].capacidad,
    ubicacion: ubicacion ?? mesas[index].ubicacion,
    estado:    estado    ?? mesas[index].estado,
    piso:      piso      ?? mesas[index].piso
  };

  res.status(200).json({ success: true, mensaje: 'Mesa actualizada exitosamente', data: mesas[index] });
});

// ─── DELETE /mesas/:id ────────────────────────────────────────────────────────
router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = mesas.findIndex(m => m.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, mensaje: `Mesa con id ${id} no encontrada` });
  }

  if (mesas[index].estado === 'ocupada') {
    return res.status(409).json({
      success: false,
      mensaje: 'No se puede eliminar una mesa que está ocupada'
    });
  }

  const eliminada = mesas.splice(index, 1)[0];
  res.status(200).json({ success: true, mensaje: 'Mesa eliminada exitosamente', data: eliminada });
});

module.exports = router;
