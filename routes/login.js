const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { query } = require('../db');

/**
 * @swagger
 * /login:
 *   post:
 *     summary: Einloggen und JWT Token erhalten
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - passwort
 *             properties:
 *               username:
 *                 type: string
 *                 example: Max
 *               passwort:
 *                 type: string
 *                 example: test123
 *     responses:
 *       200:
 *         description: Login erfolgreich, JWT Token wird zurückgegeben
 *       400:
 *         description: Fehlende Daten
 *       401:
 *         description: User nicht gefunden oder falsches Passwort
 *       500:
 *         description: Serverfehler
 */
router.post('/login', async (req, res) => {
    try {
        const { username, passwort } = req.body;

        if (!username || !passwort) {
            return res.status(400).json({ message: "Fehlende Daten" });
        }

        const sql = "SELECT * FROM Benutzer WHERE username = ?";
        const result = await query(sql, [username]);

        if (result.length === 0) {
            return res.status(401).json({ message: "User nicht gefunden" });
        }

        const user = result[0];
        const valid = await bcrypt.compare(passwort, user.passwort_hash);

        if (!valid) {
            return res.status(401).json({ message: "Falsches Passwort" });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({ token });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;