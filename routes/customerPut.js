const express = require('express');
const router = express.Router();
const { query } = require('../db');
const { authenticateToken } = require('../middleware/auth');

function parseId(param) {
    const id = Number(param);
    if (!Number.isInteger(id) || id <= 0) return null;
    return id;
}

/**
 * @swagger
 * /customers/{id}:
 *   put:
 *     summary: Vorname eines Customers aktualisieren
 *     tags: [Customers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - first_name
 *             properties:
 *               first_name:
 *                 type: string
 *                 example: Hans
 *     responses:
 *       200:
 *         description: Customer erfolgreich aktualisiert
 *       400:
 *         description: ID ungültig oder first_name fehlt
 *       401:
 *         description: Token fehlt
 *       403:
 *         description: Token ungültig
 *       404:
 *         description: Customer nicht gefunden
 *       500:
 *         description: Serverfehler
 */
router.put('/customers/:id', authenticateToken, async (req, res) => {
    try {
        const id = parseId(req.params.id);
        const { first_name } = req.body;

        if (!id) {
            return res.status(400).json({ message: "ID muss eine positive Zahl sein" });
        }

        if (!first_name) {
            return res.status(400).json({ message: "first_name fehlt" });
        }

        const sql = "UPDATE customers SET first_name = ? WHERE customer_id = ?";
        const result = await query(sql, [first_name, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Nicht gefunden" });
        }

        res.json({ message: "Aktualisiert" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;