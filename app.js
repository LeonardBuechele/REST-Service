const express = require('express');
const dotenv = require('dotenv');

const { setupSwagger } = require('./swagger');

dotenv.config();
const app = express();
app.use(express.json());
const PORT = 3000;

// Swagger
setupSwagger(app);

// DB Verbindung prüfen
const { checkConnection } = require('./db');
checkConnection();

// Error Handlers
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err.message);
    process.exit(1);
});

// Routes - Basis CRUD
app.use(require('./routes/login'));
app.use(require('./routes/customerGet'));
app.use(require('./routes/customerPost'));
app.use(require('./routes/customerPut'));
app.use(require('./routes/customerDelete'));
app.use(require('./routes/hello'));

// Routes - Erweiterte Features
app.use(require('./routes/customerDashboard'));
app.use(require('./routes/productsReport'));
app.use(require('./routes/orderDetail'));

// Root
app.get('/', (req, res) => {
    res.send('API läuft');
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Unbehandelter Fehler:', err.message);
    res.status(500).json({ message: "Interner Serverfehler" });
});

// Server starten
app.listen(PORT, () => {
    console.log(`Server läuft auf Port ${PORT}`);
});