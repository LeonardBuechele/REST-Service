const express = require('express');
const router = express.Router();
const { query } = require('../db');

// GET /products/report
// Vollständiger Produktbericht:
// products + categories + product_suppliers + suppliers
// + order_items + orders + payments + reviews + customers + address
// => alle 10 Tabellen werden genutzt

/**
 * @swagger
 * /products/report:
 *   get:
 *     summary: Vollständiger Produktbericht mit Kategorie, Suppliers, Umsatz und Bewertungen
 *     tags: [Features]
 *     responses:
 *       200:
 *         description: Produktbericht erfolgreich geladen
 *       500:
 *         description: Serverfehler
 */
router.get('/products/report', async (req, res) => {
    try {
        const sql = `
            SELECT 
                p.product_id,
                p.name                          AS product_name,
                p.price,
                p.stock,
                cat.name                        AS category,
                cat.description                 AS category_description,

                -- Supplier-Info
                GROUP_CONCAT(DISTINCT s.name ORDER BY s.name SEPARATOR ', ')
                                                AS suppliers,

                -- Bestellstatistik
                COUNT(DISTINCT oi.order_item_id) AS total_order_items,
                COALESCE(SUM(oi.quantity), 0)   AS total_quantity_sold,
                COALESCE(SUM(oi.price), 0)      AS total_revenue,

                -- Zahlungsinfo (wie viele Orders wurden bezahlt)
                COUNT(DISTINCT pay.payment_id)  AS paid_orders,

                -- Bewertungen
                COUNT(DISTINCT r.review_id)     AS review_count,
                ROUND(AVG(r.rating), 2)         AS avg_rating,

                -- Käufer-Länder (aus address)
                GROUP_CONCAT(DISTINCT a.country ORDER BY a.country SEPARATOR ', ')
                                                AS buyer_countries

            FROM products p
            JOIN categories cat          ON p.category_id    = cat.category_id
            LEFT JOIN product_suppliers ps ON p.product_id   = ps.product_id
            LEFT JOIN suppliers s          ON ps.supplier_id = s.supplier_id
            LEFT JOIN order_items oi       ON p.product_id   = oi.product_id
            LEFT JOIN orders o             ON oi.order_id    = o.order_id
            LEFT JOIN payments pay         ON o.order_id     = pay.order_id
            LEFT JOIN reviews r            ON p.product_id   = r.product_id
            LEFT JOIN customers c          ON r.customer_id  = c.customer_id
            LEFT JOIN address a            ON c.customer_id  = a.customer_id

            GROUP BY 
                p.product_id, p.name, p.price, p.stock,
                cat.name, cat.description

            ORDER BY total_revenue DESC`;

        const result = await query(sql, []);

        res.json({ status: 200, products: result, count: result.length });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;