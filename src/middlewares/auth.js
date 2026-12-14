/**
 * Middleware de autenticación por API key.
 *
 * El cliente debe enviar el header:
 *   X-API-Key: <valor de API_KEY en .env>
 *
 * Uso en rutas:
 *   import { requireApiKey } from '../middlewares/auth';
 *   router.get('/ruta', requireApiKey, controller);
 */

export const requireApiKey = (req, res, next) => {
    const apiKey = process.env.API_KEY;

    if (!apiKey) {
        // Configuración incompleta: no exponer detalle al cliente
        console.error('API_KEY no está definida en las variables de entorno.');
        return res.status(503).json({ msg: 'Servicio no disponible.' });
    }

    const provided = req.headers['x-api-key'];

    if (!provided || provided !== apiKey) {
        return res.status(401).json({ msg: 'No autorizado.' });
    }

    next();
};
