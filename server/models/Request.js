import db from '../db/database.js';

export const Request = {
    create({ buyer_id, doc_type, due_date }) {
        const stmt = db.prepare(`
      INSERT INTO requests (buyer_id, doc_type, due_date, status)
      VALUES (?, ?, ?, 'pending')
    `);
        const result = stmt.run(buyer_id, doc_type, due_date);
        return this.findById(result.lastInsertRowid);
    },

    findById(id) {
        const stmt = db.prepare('SELECT * FROM requests WHERE id = ?');
        return stmt.get(id);
    },

    findByBuyerId(buyer_id) {
        const stmt = db.prepare('SELECT * FROM requests WHERE buyer_id = ? ORDER BY created_at DESC');
        return stmt.all(buyer_id);
    },

    findAll({ status, buyer_id } = {}) {
        let query = 'SELECT * FROM requests WHERE 1=1';
        const params = [];

        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }

        if (buyer_id) {
            query += ' AND buyer_id = ?';
            params.push(buyer_id);
        }

        query += ' ORDER BY created_at DESC';

        const stmt = db.prepare(query);
        return stmt.all(...params);
    },

    updateStatus(id, status) {
        const stmt = db.prepare('UPDATE requests SET status = ? WHERE id = ?');
        stmt.run(status, id);
        return this.findById(id);
    },

    getWithFulfillments(id) {
        const request = this.findById(id);
        if (!request) return null;

        const stmt = db.prepare(`
      SELECT 
        f.id as fulfillment_id,
        f.evidence_id,
        f.fulfilled_at,
        f.shared_version_ids,
        e.doc_name,
        e.doc_type,
        e.status,
        e.expiry
      FROM fulfillments f
      JOIN evidence e ON f.evidence_id = e.id
      WHERE f.request_id = ?
    `);

        const fulfillments = stmt.all(id);

        fulfillments.forEach(f => {
            f.shared_version_ids = JSON.parse(f.shared_version_ids || '[]');
        });

        return {
            ...request,
            fulfillments
        };
    }
};
