import pkg from 'pg';
import { config } from 'dotenv';

config();

const { Pool } = pkg;

const pool = new Pool({
    user: process.env.USER,
    password: process.env.PASSWORD,
    host: process.env.SERVER,
    database: process.env.DATABASE,
    port: parseInt(process.env.DB_PORT || process.env.PORT || '5432', 10),
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
});

// función para obtener conexión
/*export const getConnection = async () => {
    try {
        return pool; // devolvemos el pool, ya listo para consultas
    } catch (error) {
        console.error('Error al conectar con PostgreSQL:', error.message);
    }
};*/

export { pool };