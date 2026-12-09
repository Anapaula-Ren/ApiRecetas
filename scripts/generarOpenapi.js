import 'dotenv/config';
import swaggerJsDoc from 'swagger-jsdoc';
import { fileURLToPath } from 'node:url';

export function generarOpenapi() {
    const opcionesJSDoc = {
        definition: {
            openapi: '3.0.3',
            info: {
                title: 'API REST de Gestión de Recetas',
                version: '1.0.0',
                description: '![Portada de la API REST de recetas](/assets/swagger-cover.svg)\n\nDesde esta documentación puedes explorar los endpoints disponibles, revisar sus parámetros y respuestas, y probar las solicitudes directamente. La API permite consultar y administrar recetas, además de subir imágenes asociadas.\n\n[Ver OpenAPI](/api-docs/openapi.json)'
            },
           servers: [{
                url: '/',
                description: 'Servidor actual (local o producción)'
           }]
        },
        apis: [
            fileURLToPath(new URL('../src/router/recetasRouter.js', import.meta.url)),
            fileURLToPath(new URL('../src/index.js', import.meta.url))
        ]
    };

    return swaggerJsDoc(opcionesJSDoc);
}

const openapiSpec = generarOpenapi();

export default openapiSpec;
