import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import { generarOpenapi } from '../scripts/generarOpenapi.js';

process.env.NODE_ENV = 'test';
process.env.API_KEY = 'test-api-key';

const { default: app } = await import('../src/index.js');

test('GET /uploads sirve las imágenes subidas', async () => {
    const nombreArchivo = `test-${randomUUID()}.svg`;
    const rutaArchivo = path.resolve('uploads', nombreArchivo);
    const contenido = '<svg xmlns="http://www.w3.org/2000/svg"></svg>';
    writeFileSync(rutaArchivo, contenido);

    try {
        const respuesta = await request(app).get(`/uploads/${nombreArchivo}`);

        assert.equal(respuesta.status, 200);
        assert.match(respuesta.headers['content-type'], /image\/svg\+xml/);
        assert.equal(respuesta.body.toString('utf8'), contenido);
    } finally {
        unlinkSync(rutaArchivo);
    }
});

test('GET /api-docs sirve la documentación Scalar', async () => {
    const respuesta = await request(app).get('/api-docs/');

    assert.equal(respuesta.status, 200);
    assert.match(respuesta.text, /<title>Scalar API Reference<\/title>/);
});

test('GET /api-docs/openapi.json muestra la especificación como JSON', async () => {
    const respuesta = await request(app).get('/api-docs/openapi.json');

    assert.equal(respuesta.status, 200);
    assert.match(respuesta.headers['content-type'], /application\/json/);
    assert.deepEqual(respuesta.body, generarOpenapi());
    assert.equal(respuesta.headers['content-disposition'], undefined);
});

test('la portada de la documentación se sirve como SVG', async () => {
    const respuesta = await request(app).get('/assets/swagger-cover.svg');

    assert.equal(respuesta.status, 200);
    assert.match(respuesta.headers['content-type'], /image\/svg\+xml/);
    assert.match(respuesta.body.toString('utf8'), /<svg/);
});

test('la introducción OpenAPI incluye la portada de Scalar', () => {
    const especificacion = generarOpenapi();

    assert.match(especificacion.info.description, /!\[.*\]\(\/assets\/swagger-cover\.svg\)/);
});

test('la página principal conserva el botón para consultar el catálogo completo', async () => {
    const respuesta = await request(app).get('/');

    assert.equal(respuesta.status, 200);
    assert.ok(respuesta.text.includes('GET /recetas'));
    assert.ok(respuesta.text.includes('href="/catalogo"'));
    assert.ok(respuesta.text.includes("sessionStorage.setItem('apiKey'"));
    assert.ok(!respuesta.text.includes('idReceta'));
    assert.ok(!respuesta.text.includes('Ver Pastel de chocolate'));
});

test('GET /catalogo reutiliza la API key ingresada en la página principal', async () => {
    const respuesta = await request(app).get('/catalogo');

    assert.equal(respuesta.status, 200);
    assert.match(respuesta.text, /Catálogo de Recetas/);
    assert.match(respuesta.text, /sessionStorage\.getItem\('apiKey'\)/);
    assert.match(respuesta.text, /x-api-key/);
    assert.ok(!respuesta.text.includes('type="password"'));
    assert.ok(!respuesta.text.includes('Pastel de chocolate'));
});

test('GET /recetas devuelve recetas con la API key', async () => {
    const respuesta = await request(app)
        .get('/recetas')
        .set('x-api-key', process.env.API_KEY);

    assert.equal(respuesta.status, 200);
    assert.ok(Array.isArray(respuesta.body));
    assert.ok(respuesta.body.length > 0);
    assert.equal(respuesta.body[0].nombre, 'Pastel de chocolate');
    assert.ok(respuesta.body[0]._links.self);
});

test('GET /recetas devuelve todas las recetas aunque se envíen antiguos filtros', async () => {
    const listaCompleta = await request(app)
        .get('/recetas')
        .set('x-api-key', process.env.API_KEY);
    const conAntiguosFiltros = await request(app)
        .get('/recetas?nombre=inexistente&categoria=inexistente&tiempoMax=1')
        .set('x-api-key', process.env.API_KEY);

    assert.equal(listaCompleta.status, 200);
    assert.equal(conAntiguosFiltros.status, 200);
    assert.deepEqual(
        conAntiguosFiltros.body.map(receta => receta.id),
        listaCompleta.body.map(receta => receta.id)
    );
});

test('GET /recetas/:id devuelve la receta y un enlace de navegación válido', async () => {
    const respuesta = await request(app)
        .get('/recetas/1')
        .set('x-api-key', process.env.API_KEY);

    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.id, 1);
    assert.equal(respuesta.body.nombre, 'Pastel de chocolate');
    assert.match(respuesta.body._links.self.href, /\/recetas\/1$/);
});

test('GET /recetas rechaza una API key ausente o inválida', async () => {
    const sinApiKey = await request(app).get('/recetas');
    const apiKeyInvalida = await request(app)
        .get('/recetas')
        .set('x-api-key', 'clave-incorrecta');

    for (const respuesta of [sinApiKey, apiKeyInvalida]) {
        assert.equal(respuesta.status, 401);
        assert.deepEqual(respuesta.body, {
            exito: false,
            error: {
                codigo: 401,
                estado: 'No autorizado (Unauthorized)',
                mensaje: 'API key ausente o inválida.'
            }
        });
    }
});

test('una ruta inexistente muestra la vista Pug de error en el navegador', async () => {
    const respuesta = await request(app)
        .get('/ruta-inexistente')
        .set('Accept', 'text/html');

    assert.equal(respuesta.status, 404);
    assert.match(respuesta.text, /404 - No encontrado/);
    assert.match(respuesta.text, /Volver al inicio/);
});

test('una ruta inexistente de la API mantiene la respuesta JSON', async () => {
    const respuesta = await request(app)
        .get('/recetas/999')
        .set('x-api-key', process.env.API_KEY);

    assert.equal(respuesta.status, 404);
    assert.equal(respuesta.body.error.codigo, 404);
    assert.equal(respuesta.body.error.mensaje, 'Receta no encontrada');
});
