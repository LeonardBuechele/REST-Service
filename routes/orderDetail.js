const express = require('express');
const router = express.Router();
const { query } = require('../db');

// GET /orders/:id/detail
// Vollständige Bestelldetails:
// orders + customers + address + order_items + products
// + categories + payments + reviews + product_suppliers + suppliers

/**
 * @swagger
 * /orders/{id}/detail:
 *   get:
 *     summary: Vollständige Bestelldetails mit Customer, Zahlung, Produkten und Suppliers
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
 *         description: Bestelldetails erfolgreich geladen
 *       400:
 *         description: ID muss eine positive Zahl sein
 *       404:
 *         description: Order nicht gefunden
 *       500:
 *         description: Serverfehler
 */
router.get('/orders/:id/detail', async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: "ID muss eine positive Zahl sein" });
        }

        // Order + Customer + Adresse + Payment
        const headerSql = `
            SELECT 
                o.order_id, o.order_date, o.status,
                c.customer_id, c.first_name, c.last_name, c.email, c.phone,
                a.street, a.city, a.postal_code, a.country,
                pay.payment_id, pay.payment_date, pay.amount, pay.payment_method
            FROM orders o
            JOIN customers c       ON o.customer_id  = c.customer_id
            LEFT JOIN address a    ON c.customer_id  = a.customer_id
            LEFT JOIN payments pay ON o.order_id     = pay.order_id
            WHERE o.order_id = ?`;
        const headerResult = await query(headerSql, [id]);

        if (headerResult.length === 0) {
            return res.status(404).json({ message: "Order nicht gefunden" });
        }

        // Order Items + Products + Categories + Suppliers + Reviews
        const itemsSql = `
            SELECT 
                oi.order_item_id, oi.quantity, oi.price AS item_price,
                p.product_id, p.name AS product_name, p.stock,
                cat.name AS category,
                GROUP_CONCAT(DISTINCT s.name ORDER BY s.name SEPARATOR ', ') AS suppliers,
                ROUND(AVG(r.rating), 2) AS avg_product_rating,
                COUNT(DISTINCT r.review_id)              AS review_count
            FROM order_items oi
            JOIN products p            ON oi.product_id   = p.product_id
            JOIN categories cat        ON p.category_id   = cat.category_id
            LEFT JOIN product_suppliers ps ON p.product_id  = ps.product_id
            LEFT JOIN suppliers s          ON ps.supplier_id = s.supplier_id
            LEFT JOIN reviews r            ON p.product_id  = r.product_id
            WHERE oi.order_id = ?
            GROUP BY 
                oi.order_item_id, oi.quantity, oi.price,
                p.product_id, p.name, p.stock, cat.name`;
        const itemsResult = await query(itemsSql, [id]);

        res.json({
            status: 200,
            order: headerResult[0],
            items: itemsResult
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


// GET /stats
// Shop-weite Statistiken über alle 10 Tabellen

/**
 * @swagger
 * /stats:
 *   get:
 *     summary: Shop-weite Gesamtstatistik über alle Tabellen
 *     tags: [Features]
 *     responses:
 *       200:
 *         description: Statistik erfolgreich geladen
 *       500:
 *         description: Serverfehler
 */
router.get('/stats', async (req, res) => {
    try {
        const sql = `
            SELECT
                -- customers + address
                (SELECT COUNT(*) FROM customers)                         AS total_customers,
                (SELECT COUNT(*) FROM address)                           AS total_addresses,

                -- products + categories
                (SELECT COUNT(*) FROM products)                          AS total_products,
                (SELECT COUNT(*) FROM categories)                        AS total_categories,

                -- suppliers + product_suppliers
                (SELECT COUNT(*) FROM suppliers)                         AS total_suppliers,
                (SELECT COUNT(*) FROM product_suppliers)                 AS total_product_supplier_links,

                -- orders + order_items
                (SELECT COUNT(*) FROM orders)                            AS total_orders,
                (SELECT COUNT(*) FROM order_items)                       AS total_order_items,
                (SELECT COALESCE(SUM(quantity), 0) FROM order_items)     AS total_items_sold,

                -- payments
                (SELECT COUNT(*) FROM payments)                          AS total_payments,
                (SELECT COALESCE(SUM(amount), 0) FROM payments)          AS total_revenue,

                -- reviews
                (SELECT COUNT(*) FROM reviews)                           AS total_reviews,
                (SELECT ROUND(AVG(rating), 2) FROM reviews)              AS avg_rating,

                -- Top-Kategorie nach Umsatz
                (SELECT cat.name
                 FROM categories cat
                 JOIN products p      ON cat.category_id = p.category_id
                 JOIN order_items oi  ON p.product_id    = oi.product_id
                 GROUP BY cat.category_id
                 ORDER BY SUM(oi.price) DESC
                 LIMIT 1)                                                AS top_category_by_revenue,

                -- Top-Supplier nach Anzahl Produkte
                (SELECT s.name
                 FROM suppliers s
                 JOIN product_suppliers ps ON s.supplier_id = ps.supplier_id
                 GROUP BY s.supplier_id
                 ORDER BY COUNT(*) DESC
                 LIMIT 1)                                                AS top_supplier_by_products,

                -- Meistbestelltes Produkt
                (SELECT p.name
                 FROM products p
                 JOIN order_items oi ON p.product_id = oi.product_id
                 GROUP BY p.product_id
                 ORDER BY SUM(oi.quantity) DESC
                 LIMIT 1)                                                AS best_selling_product,

                -- Land mit meisten Bestellungen
                (SELECT a.country
                 FROM address a
                 JOIN customers c  ON a.customer_id = c.customer_id
                 JOIN orders o     ON c.customer_id = o.customer_id
                 GROUP BY a.country
                 ORDER BY COUNT(o.order_id) DESC
                 LIMIT 1)                                                AS top_country_by_orders`;

        const result = await query(sql, []);

        res.json({ status: 200, stats: result[0] });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;