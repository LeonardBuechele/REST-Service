const express = require('express');
const router = express.Router();
const { query } = require('../db');

// GET /customer/:id/dashboard
// Liefert ein vollständiges Profil eines Kunden:
// customers + address + orders + order_items + products + categories
// + payments + reviews + suppliers (via product_suppliers)
// => alle 10 Tabellen werden genutzt

/**
 * @swagger
 * /customer/{id}/dashboard:
 *   get:
 *     summary: Vollständiges Kundenprofil mit Bestellungen, Zahlungen und Reviews
 *     tags: [Features]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Dashboard erfolgreich geladen (customer, orders, reviews)
 *       400:
 *         description: ID muss eine positive Zahl sein
 *       404:
 *         description: Kein Customer gefunden
 *       500:
 *         description: Serverfehler
 */
router.get('/customer/:id/dashboard', async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: "ID muss eine positive Zahl sein" });
        }

        // 1. Customer + Adresse
        const customerSql = `
            SELECT 
                c.customer_id, c.first_name, c.last_name, c.email, c.phone, c.created_at,
                a.street, a.city, a.postal_code, a.country
            FROM customers c
            LEFT JOIN address a ON c.customer_id = a.customer_id
            WHERE c.customer_id = ?`;
        const customerResult = await query(customerSql, [id]);

        if (customerResult.length === 0) {
            return res.status(404).json({ message: "Kein Customer gefunden" });
        }

        // 2. Orders + Order Items + Products + Categories + Payments
        const ordersSql = `
            SELECT 
                o.order_id, o.order_date, o.status,
                oi.order_item_id, oi.quantity, oi.price AS item_price,
                p.product_id, p.name AS product_name, p.description AS product_description,
                cat.name AS category_name,
                pay.payment_id, pay.payment_date, pay.amount, pay.payment_method
            FROM orders o
            JOIN order_items oi   ON o.order_id     = oi.order_id
            JOIN products p       ON oi.product_id  = p.product_id
            JOIN categories cat   ON p.category_id  = cat.category_id
            LEFT JOIN payments pay ON o.order_id    = pay.order_id
            WHERE o.customer_id = ?
            ORDER BY o.order_date DESC`;
        const ordersResult = await query(ordersSql, [id]);

        // 3. Reviews des Kunden + Produkt + Supplier
        const reviewsSql = `
            SELECT 
                r.review_id, r.rating, r.comment, r.created_at,
                p.name AS product_name,
                s.name AS supplier_name, s.contact_email AS supplier_email
            FROM reviews r
            JOIN products p          ON r.product_id   = p.product_id
            JOIN product_suppliers ps ON p.product_id  = ps.product_id
            JOIN suppliers s         ON ps.supplier_id = s.supplier_id
            WHERE r.customer_id = ?
            ORDER BY r.created_at DESC`;
        const reviewsResult = await query(reviewsSql, [id]);

        res.json({
            status: 200,
            customer: customerResult[0],
            orders: ordersResult,
            reviews: reviewsResult
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;