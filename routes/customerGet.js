const express = require('express');
const router = express.Router();
const { query } = require('../db');

function parseId(param) {
    const id = Number(param);
    if (!Number.isInteger(id) || id <= 0) return null;
    return id;
}

/**
 * @swagger
 * /customer/{id}:
 *   get:
 *     summary: Einen Customer anhand der ID abrufen
 *     tags: [Customers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Customer gefunden
 *       400:
 *         description: ID muss eine positive Zahl sein
 *       404:
 *         description: Kein Customer gefunden
 *       500:
 *         description: Serverfehler
 */
router.get('/customer/:id', async (req, res) => {
    try {
        const id = parseId(req.params.id);

        if (!id) {
            return res.status(400).json({ message: "ID muss eine positive Zahl sein" });
        }

        const sql = "SELECT * FROM customers WHERE customer_id = ?";
        const customer = await query(sql, [id]);

        if (customer.length === 0) {
            return res.status(404).json({ message: "Kein Customer gefunden" });
        }

        res.json({ status: 200, customer, row: customer.length });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;