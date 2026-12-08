# API REST de Recetas

API de recetas creada con Node.js y Express. Incluye autenticación por API key,
validación con Joi, carga de imágenes y documentación interactiva con Swagger.

## Iniciar el servidor

Instala dependencias:

```bash
npm install
```

Configura `.env`:

```env
API_KEY=tu_clave_api
PORT=3000
```

El servidor usa HTTPS y necesita `ssl/server.crt` y `ssl/server.key`. Después
inícialo con:

```bash
npm start
```

## Rutas principales

Las rutas de recetas y carga de imágenes requieren el encabezado
`x-api-key: tu_clave_api`.

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/recetas` | Lista todas las recetas. |
| `GET` | `/recetas/:id` | Consulta una receta por ID. |
| `POST` | `/recetas` | Crea una receta. |
| `PUT` | `/recetas/:id` | Reemplaza los datos de una receta. |
| `PATCH` | `/recetas/:id` | Actualiza uno o más campos de una receta. |
| `DELETE` | `/recetas/:id` | Elimina una receta. |
| `POST` | `/subir` | Sube una imagen usando el campo `archivo`. |

Swagger muestra los parámetros y respuestas de cada ruta en `/api-docs`.
La introducción de Scalar muestra la portada SVG disponible en
`/assets/swagger-cover.svg`.
Para consultar una receta por ID, abre `GET /recetas/{id}` en Swagger,
autoriza la API key y usa el ID en el campo del parámetro. Por ejemplo, el ID
`4` corresponde a `/recetas/4`; no escribas los dos puntos ni las llaves.

## Despliegue

La API está desplegada en Railway y utiliza una base de datos MySQL alojada en
Railway. La documentación interactiva está disponible en `/api-docs`.

## Pruebas

Ejecuta `npm test`. Las pruebas usan Supertest y no requieren iniciar el
servidor ni configurar certificados.
