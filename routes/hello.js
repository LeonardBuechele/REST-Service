const express = require('express');
const router = express.Router();

/**
 * @swagger
 * /hello:
 *   get:
 *     summary: Testroute mit Name und Alter als Query-Parameter
 *     tags: [Test]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *         example: Max
 *       - in: query
 *         name: age
 *         required: true
 *         schema:
 *           type: integer
 *         example: 25
 *     responses:
 *       200:
 *         description: Name und Alter zurückgegeben
 */
router.get('/hello', (req, res) => {
    const { name, age } = req.query;

    if (!name || !isNaN(name)) {
        return res.send("Name ungültig");
    }

    if (!age || isNaN(age)) {
        return res.send("Alter ungültig");
    }

    res.send(`Name: ${name}, Alter: ${age}`);
});

module.exports = router;