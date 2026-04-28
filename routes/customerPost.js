const express = require('express');
const router = express.Router();
const { query } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { validateCustomer } = require('../schemas/customerSchema');

/**
 * @swagger
 * /customers:
 *   post:
 *     summary: Neuen Customer erstellen
 *     tags: [Customers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - first_name
 *               - last_name
 *               - email
 *               - phone
 *             properties:
 *               first_name:
 *                 type: string
 *                 example: Max
 *               last_name:
 *                 type: string
 *                 example: Mustermann
 *               email:
 *                 type: string
 *                 example: max@example.com
 *               phone:
 *                 type: string
 *                 example: "123456789"
 *     responses:
 *       201:
 *         description: Customer erfolgreich erstellt
 *       400:
 *         description: Validierungsfehler
 *       401:
 *         description: Token fehlt
 *       403:
 *         description: Token ungültig
 *       500:
 *         description: Serverfehler
 */
router.post('/customers', authenticateToken, async (req, res) => {
    try {
        const valid = validateCustomer(req.body);

        if (!valid) {
            return res.status(400).json({
                message: "Validierungsfehler",
                errors: validateCustomer.errors
            });
        }

        const { first_name, last_name, email, phone } = req.body;

        const sql = `
        INSERT INTO customers (first_name, last_name, email, phone)
        VALUES (?, ?, ?, ?)`;

        const result = await query(sql, [first_name, last_name, email, phone]);

        res.status(201).json({ message: "Customer erstellt", insertId: result.insertId });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;