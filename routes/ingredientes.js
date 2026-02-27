const express = require('express');
const router = express.Router();

// Base de datos en memoria
let ingredientes = [
  { id: 1, nombre: 'Carne de res',  unidad: 'kg',    stock: 15.5, precio_unitario: 32000, categoria: 'proteina' },
  { id: 2, nombre: 'Papa pastusa',  unidad: 'kg',    stock: 30.0, precio_unitario: 2500,  categoria: 'vegetal'  },
  { id: 3, nombre: 'Frijol rojo',   unidad: 'kg',    stock: 10.0, precio_unitario: 6000,  categoria: 'grano'    },
  { id: 4, nombre: 'Leche de coco', unidad: 'litro', stock: 8.0,  precio_unitario: 7000,  categoria: 'lacteo'   },
  { id: 5, nombre: 'Limón Tahití',  unidad: 'unidad',stock: 100,  precio_unitario: 300,   categoria: 'fruta'    },
];
let nextId = 6;

// ─── GET /ingredientes ────────────────────────────────────────────────────────
// Query params: ?categoria=proteina  ?stock_minimo=5  ?nombre=papa
router.get('/', (req, res) => {
  let resultado = [...ingredientes];

  if (req.query.categoria) {
    resultado = resultado.filter(i => i.categoria === req.query.categoria);
  }
  if (req.query.stock_minimo) {
    const min = parseFloat(req.query.stock_minimo);
    resultado = resultado.filter(i => i.stock >= min);
  }
  if (req.query.nombre) {
    const busqueda = req.query.nombre.toLowerCase();
    resultado = resultado.filter(i => i.nombre.toLowerCase().includes(busqueda));
  }

  // Header para indicar si se quiere ver stock crítico (< 5 unidades)
  const alertaStock = req.headers['x-alerta-stock'] === 'true';
  if (alertaStock) {
    resultado = resultado.filter(i => i.stock < 5);
  }

  res.status(200).json({
    success: true,
    total: resultado.length,
    data: resultado
  });
});

// ─── GET /ingredientes/:id ────────────────────────────────────────────────────
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const ingrediente = ingredientes.find(i => i.id === id);

  if (!ingrediente) {
    return res.status(404).json({ success: false, mensaje: `Ingrediente con id ${id} no encontrado` });
  }

  res.status(200).json({ success: true, data: ingrediente });
});

// ─── POST /ingredientes ───────────────────────────────────────────────────────
router.post('/', (req, res) => {
  const { nombre, unidad, stock, precio_unitario, categoria } = req.body;

  if (!nombre || !unidad || stock === undefined || precio_unitario === undefined) {
    return res.status(400).json({
      success: false,
      mensaje: 'Los campos nombre, unidad, stock y precio_unitario son obligatorios'
    });
  }

  // Verificar que no exista un ingrediente con el mismo nombre
  const existe = ingredientes.find(i => i.nombre.toLowerCase() === nombre.toLowerCase());
  if (existe) {
    return res.status(409).json({
      success: false,
      mensaje: `Ya existe un ingrediente con el nombre '${nombre}'`
    });
  }

  const nuevoIngrediente = {
    id: nextId++,
    nombre,
    unidad,
    stock: parseFloat(stock),
    precio_unitario: parseFloat(precio_unitario),
    categoria: categoria || 'otro'
  };

  ingredientes.push(nuevoIngrediente);
  res.status(201).json({
    success: true,
    mensaje: 'Ingrediente creado exitosamente',
    data: nuevoIngrediente
  });
});

// ─── PUT /ingredientes/:id ────────────────────────────────────────────────────
router.put('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = ingredientes.findIndex(i => i.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, mensaje: `Ingrediente con id ${id} no encontrado` });
  }

  const { nombre, unidad, stock, precio_unitario, categoria } = req.body;

  ingredientes[index] = {
    ...ingredientes[index],
    nombre:          nombre          ?? ingredientes[index].nombre,
    unidad:          unidad          ?? ingredientes[index].unidad,
    stock:           stock           ?? ingredientes[index].stock,
    precio_unitario: precio_unitario ?? ingredientes[index].precio_unitario,
    categoria:       categoria       ?? ingredientes[index].categoria
  };

  res.status(200).json({
    success: true,
    mensaje: 'Ingrediente actualizado exitosamente',
    data: ingredientes[index]
  });
});

// ─── DELETE /ingredientes/:id ─────────────────────────────────────────────────
router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = ingredientes.findIndex(i => i.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, mensaje: `Ingrediente con id ${id} no encontrado` });
  }

  const eliminado = ingredientes.splice(index, 1)[0];
  res.status(200).json({
    success: true,
    mensaje: 'Ingrediente eliminado exitosamente',
    data: eliminado
  });
});

module.exports = router;
