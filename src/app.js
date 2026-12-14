import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import pwdRoutes from './routes/pwd.routes';
import { requireApiKey } from './middlewares/auth';

const app = express();

// Restringe el origen a lo definido en CORS_ORIGIN (separado por comas para múltiples orígenes).
// Si no se define, deniega todas las solicitudes cross-origin.
const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map(o => o.trim())
    : [];

app.use(cors({
    origin: (origin, callback) => {
        // Permitir peticiones sin origen (p.ej. Postman, server-to-server)
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        callback(new Error(`CORS: origen no permitido — ${origin}`));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'X-API-Key'],
}));

app.set('port', process.env.APP_PORT || 5000);
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Todas las rutas de la API requieren API key válida
app.use('/api/pwd', requireApiKey, pwdRoutes);

export default app;
