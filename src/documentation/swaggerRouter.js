import { Router } from 'express';
import { apiReference } from '@scalar/express-api-reference';
import openapiSpec from '../../scripts/generarOpenapi.js';

const router = Router();

router.get('/openapi.json', (_req, res) => {
    res.json(openapiSpec);
});

router.use('/', apiReference({
    content: openapiSpec
}));

export default router;
