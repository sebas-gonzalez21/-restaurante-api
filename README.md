# 🍽️ Restaurante API

API REST desarrollada con **Node.js** y **Express.js** para la gestión de un restaurante. Incluye cuatro módulos: Platos, Ingredientes, Mesas y Órdenes.

---

## 🚀 Instalación y Ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/restaurante-api.git

# 2. Entrar a la carpeta
cd restaurante-api

# 3. Instalar dependencias
npm install

# 4. Iniciar el servidor
npm start
```

El servidor quedará corriendo en: `http://localhost:3000`

---

## 📁 Estructura del Proyecto

```
restaurante-api/
├── index.js
├── package.json
└── routes/
    ├── platos.js
    ├── ingredientes.js
    ├── mesas.js
    └── ordenes.js
```

---

## 📌 Convenciones Generales

### Formato de Respuesta
Todas las respuestas siguen el mismo formato JSON:

```json
// Éxito
{ "success": true, "data": { ... } }

// Error
{ "success": false, "mensaje": "Descripción del error" }
```

### Códigos HTTP Utilizados
| Código | Significado |
|--------|-------------|
| 200 | OK — consulta o actualización exitosa |
| 201 | Created — recurso creado correctamente |
| 400 | Bad Request — datos incompletos o inválidos |
| 401 | Unauthorized — header de autenticación faltante |
| 404 | Not Found — recurso no encontrado |
| 409 | Conflict — duplicado o estado inválido |

---

## 🍲 API de Platos — `/platos`

Gestiona el menú del restaurante.

### Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/platos` | Lista todos los platos |
| GET | `/platos/:id` | Obtiene un plato por ID |
| POST | `/platos` | Crea un nuevo plato |
| PUT | `/platos/:id` | Actualiza un plato |
| DELETE | `/platos/:id` | Elimina un plato |

### Headers Requeridos
| Header | Valor | Endpoint |
|--------|-------|----------|
| `x-api-key` | cualquier texto | GET `/platos` |

### Query Params — GET `/platos`
| Parámetro | Ejemplo | Descripción |
|-----------|---------|-------------|
| `categoria` | `?categoria=sopa` | Filtra por categoría |
| `disponible` | `?disponible=true` | Filtra por disponibilidad |
| `precio_max` | `?precio_max=30000` | Precio máximo |

### Ejemplo — Crear Plato
```http
POST /platos
Content-Type: application/json

{
  "nombre": "Bandeja Paisa",
  "categoria": "plato_fuerte",
  "precio": 28000,
  "descripcion": "Frijoles, chicharrón, arroz, huevo y aguacate"
}
```

---

## 🥦 API de Ingredientes — `/ingredientes`

Controla el inventario de insumos de cocina.

### Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/ingredientes` | Lista todos los ingredientes |
| GET | `/ingredientes/:id` | Obtiene un ingrediente por ID |
| POST | `/ingredientes` | Registra un nuevo ingrediente |
| PUT | `/ingredientes/:id` | Actualiza un ingrediente |
| DELETE | `/ingredientes/:id` | Elimina un ingrediente |

### Headers Opcionales
| Header | Valor | Descripción |
|--------|-------|-------------|
| `x-alerta-stock` | `true` | Muestra solo ingredientes con stock menor a 5 |

### Query Params — GET `/ingredientes`
| Parámetro | Ejemplo | Descripción |
|-----------|---------|-------------|
| `categoria` | `?categoria=proteina` | Filtra por categoría |
| `stock_minimo` | `?stock_minimo=10` | Stock mayor o igual al valor |
| `nombre` | `?nombre=papa` | Búsqueda parcial por nombre |

### Ejemplo — Crear Ingrediente
```http
POST /ingredientes
Content-Type: application/json

{
  "nombre": "Carne de res",
  "unidad": "kg",
  "stock": 15.5,
  "precio_unitario": 32000,
  "categoria": "proteina"
}
```

---

## 🪑 API de Mesas — `/mesas`

Administra las mesas y su disponibilidad.

### Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/mesas` | Lista todas las mesas |
| GET | `/mesas/:id` | Obtiene una mesa por ID |
| POST | `/mesas` | Registra una nueva mesa |
| PUT | `/mesas/:id` | Actualiza estado o datos de la mesa |
| DELETE | `/mesas/:id` | Elimina una mesa (no si está ocupada) |

### Headers Opcionales
| Header | Valor | Descripción |
|--------|-------|-------------|
| `x-solo-resumen` | `true` | Devuelve conteo de mesas por estado |

### Query Params — GET `/mesas`
| Parámetro | Ejemplo | Descripción |
|-----------|---------|-------------|
| `estado` | `?estado=disponible` | Filtra por estado |
| `ubicacion` | `?ubicacion=terraza` | Filtra por zona |
| `capacidad_min` | `?capacidad_min=4` | Capacidad mínima |
| `piso` | `?piso=2` | Filtra por piso |

### Estados Válidos
`disponible` · `ocupada` · `reservada` · `mantenimiento`

### Ejemplo — Cambiar Estado de Mesa
```http
PUT /mesas/1
Content-Type: application/json

{
  "estado": "ocupada"
}
```

---

## 📋 API de Órdenes — `/ordenes`

Gestiona los pedidos de los clientes. Calcula automáticamente subtotal, IVA (19%) y total.

### Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/ordenes` | Lista todas las órdenes |
| GET | `/ordenes/:id` | Obtiene una orden por ID |
| POST | `/ordenes` | Crea una nueva orden |
| PUT | `/ordenes/:id` | Actualiza estado o items |
| DELETE | `/ordenes/:id` | Elimina una orden (solo pendiente o cancelada) |

### Headers Opcionales
| Header | Valor | Descripción |
|--------|-------|-------------|
| `x-formato-respuesta` | `resumido` | Respuesta simplificada sin detalle de items |

### Query Params — GET `/ordenes`
| Parámetro | Ejemplo | Descripción |
|-----------|---------|-------------|
| `estado` | `?estado=pendiente` | Filtra por estado |
| `mesa_id` | `?mesa_id=3` | Filtra por mesa |
| `mesero` | `?mesero=Carlos` | Búsqueda por nombre de mesero |
| `fecha` | `?fecha=2025-01-15` | Filtra por fecha de creación |

### Estados Válidos
`pendiente` · `en_preparacion` · `lista` · `entregada` · `cancelada`

### Ejemplo — Crear Orden
```http
POST /ordenes
Content-Type: application/json

{
  "mesa_id": 3,
  "mesero": "Carlos Pérez",
  "items": [
    {
      "plato_id": 1,
      "nombre_plato": "Bandeja Paisa",
      "cantidad": 2,
      "precio_unitario": 28000
    },
    {
      "plato_id": 4,
      "nombre_plato": "Limonada de Coco",
      "cantidad": 2,
      "precio_unitario": 8000
    }
  ]
}
```

### Respuesta
```json
{
  "success": true,
  "mensaje": "Orden creada exitosamente",
  "data": {
    "id": 3,
    "mesa_id": 3,
    "mesero": "Carlos Pérez",
    "estado": "pendiente",
    "subtotal": 72000,
    "impuesto": 13680,
    "total": 85680
  }
}
```

---

## 🔗 Tecnologías

- [Node.js](https://nodejs.org/) v18+
- [Express.js](https://expressjs.com/) v4.18

---

## 👥 Autores

Proyecto desarrollado como actividad académica en el SENA.
