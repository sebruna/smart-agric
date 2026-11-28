import db from '../config/db.js';

class Order {
    // 1. Submit a trade proposal contract
    static async create({ crop_id, buyer_id, offer_price, quantity_kg }) {
        const [result] = await db.execute(
            'INSERT INTO orders (crop_id, buyer_id, offer_price, quantity_kg) VALUES (?, ?, ?, ?)',
            [crop_id, buyer_id, offer_price, quantity_kg]
        );
        return result.insertId;
    }

    // 2. Buyer views their submitted contracts
    static async findByBuyerId(buyerId) {
        const [rows] = await db.execute(
            `SELECT orders.*, crops.crop_type, users.name AS farmer_name, users.email
             FROM orders
             JOIN crops ON orders.crop_id = crops.id
             JOIN fields ON crops.field_id = fields.id
             JOIN users ON fields.farmer_id = users.id
             WHERE orders.buyer_id = ?`,
            [buyerId]
        );
        return rows;
    }

    static async updatePaymentStatus(orderId, payment_status) {
        const sql = `
            UPDATE orders 
            SET payment_status = ? 
            WHERE id = ? AND status = 'accepted'
        `;
        const [result] = await db.query(sql, [payment_status, orderId]);
        return result;
    };

    // 4. Update contract statuses (Accept / Reject)
    static async updateStatus(orderId, status) {
        const [result] = await db.execute(
            'UPDATE orders SET status = ? WHERE id = ?',
            [status, orderId]
        );
        return result.affectedRows;
    }

    static async findIncomingByFarmerId(farmerId) {
        const [rows] = await db.execute(
            `SELECT orders.*, crops.crop_type, users.name AS buyer_name,
                    /* We set a mock market baseline price based on the crop type */
                    CASE
                        WHEN crops.crop_type LIKE '%Wheat%' THEN 3.50
                        WHEN crops.crop_type LIKE '%Corn%' THEN 2.00
                        WHEN crops.crop_type LIKE '%Tomato%' THEN 1.50
                        ELSE 2.50 -- Default baseline fallback price
                    END as market_baseline,
                    /* Calculate if the offer price drops 20% or more below baseline */
                    CASE
                        WHEN orders.offer_price <= (
                            CASE
                                WHEN crops.crop_type LIKE '%Wheat%' THEN 3.50 * 0.80
                                WHEN crops.crop_type LIKE '%Corn%' THEN 2.00 * 0.80
                                WHEN crops.crop_type LIKE '%Tomato%' THEN 1.50 * 0.80
                                ELSE 2.50 * 0.80
                            END
                        ) THEN 'CRITICAL_LOW'
                        ELSE 'STANDARD'
                    END as price_evaluation
             FROM orders
             JOIN crops ON orders.crop_id = crops.id
             JOIN fields ON crops.field_id = fields.id
             JOIN users ON orders.buyer_id = users.id
             WHERE fields.farmer_id = ?`,
            [farmerId]
        );
        return rows;
    }

    static async getReceiptData(orderId, buyerId) {
        const sql = `
            SELECT 
                o.id AS deal_id,
                o.created_at AS order_date,
                o.quantity_kg,
                o.offer_price,
                SUM(quantity_kg*offer_price) AS total_amount,
                o.status,
                o.payment_status,
                c.crop_type,
                c.unit,
                b.name AS buyer_name,
                b.email AS buyer_email,
                u.name AS farmer_name,
                f.name,
                f.location AS farm_location,
                fp.contact_phone AS farmer_phone
            FROM orders o
            JOIN crops c ON o.crop_id = c.id
            JOIN users b ON o.buyer_id = b.id
            JOIN fields f ON c.field_id = f.id
            JOIN users u ON f.farmer_id = u.id
            LEFT JOIN farmer_profiles fp ON f.id = fp.user_id
            WHERE o.id = ? 
                AND o.buyer_id = ? 
                AND o.status = 'accepted'
        `;
        const [rows] = await db.query(sql, [orderId, buyerId]);
        return rows[0];
        }
}

export default Order;