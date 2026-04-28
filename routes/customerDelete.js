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
 *   delete:
 *     summary: Customer anhand der ID löschen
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
 *     responses:
 *       200:
 *         description: Customer erfolgreich gelöscht
 *       400:
 *         description: ID muss eine positive Zahl sein
 *       401:
 *         description: Token fehlt
 *       403:
 *         description: Token ungültig
 *       404:
 *         description: Customer nicht gefunden
 *       500:
 *         description: Serverfehler
 */
router.delete('/customers/:id', authenticateToken, async (req, res) => {
    try {
        const id = parseId(req.params.id);

        if (!id) {
            return res.status(400).json({ message: "ID muss eine positive Zahl sein" });
        }

        const sql = "DELETE FROM customers WHERE customer_id = ?";
        const result = await query(sql, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Nicht gefunden" });
        }

        res.json({ message: "Gelöscht" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;