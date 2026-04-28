const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    connectionLimit: 100,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

async function query(sql, params) {
    const [result] = await pool.execute(sql, params);
    return result;
}

async function checkConnection() {
    try {
        await pool.query('SELECT 1');
        console.log('Connected to MySQL');
    } catch (err) {
        console.error('DB Verbindung fehlgeschlagen:', err.message);
        process.exit(1);
    }
}

module.exports = { pool, query, checkConnection };