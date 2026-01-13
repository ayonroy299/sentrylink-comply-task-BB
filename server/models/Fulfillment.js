import db from '../db/database.js';

export const Fulfillment = {
 
    create({ request_id, evidence_id, shared_version_ids }) {
        const versionStmt = db.prepare(`
      SELECT id FROM evidence_versions
      WHERE evidence_id = ? AND id IN (${shared_version_ids.join(',')})
    `);
        const validVersions = versionStmt.all(evidence_id);

        if (validVersions.length !== shared_version_ids.length) {
            throw new Error('Some version IDs are invalid');
        }
        const stmt = db.prepare(`
      INSERT INTO fulfillments (request_id, evidence_id, shared_version_ids)
      VALUES (?, ?, ?)
    `);

        const result = stmt.run(
            request_id,
            evidence_id,
            JSON.stringify(shared_version_ids)
        );

        const updateStmt = db.prepare(`
      UPDATE requests SET status = 'fulfilled' WHERE id = ?
    `);
        updateStmt.run(request_id);

        return this.findById(result.lastInsertRowid);
    },

    findById(id) {
        const stmt = db.prepare('SELECT * FROM fulfillments WHERE id = ?');
        const fulfillment = stmt.get(id);

        if (fulfillment) {
            fulfillment.shared_version_ids = JSON.parse(fulfillment.shared_version_ids);
        }

        return fulfillment;
    },

    findByRequestId(request_id) {
        const stmt = db.prepare(`
      SELECT 
        f.*,
        e.doc_name,
        e.doc_type
      FROM fulfillments f
      JOIN evidence e ON f.evidence_id = e.id
      WHERE f.request_id = ?
    `);

        const fulfillments = stmt.all(request_id);

        fulfillments.forEach(f => {
            f.shared_version_ids = JSON.parse(f.shared_version_ids);
        });

        return fulfillments;
    },

    getWithDetails(id) {
        const fulfillment = this.findById(id);
        if (!fulfillment) return null;

        const evidenceStmt = db.prepare('SELECT * FROM evidence WHERE id = ?');
        const evidence = evidenceStmt.get(fulfillment.evidence_id);

        const versionStmt = db.prepare(`
      SELECT * FROM evidence_versions
      WHERE id IN (${fulfillment.shared_version_ids.join(',')})
      ORDER BY version_number DESC
    `);
        const versions = versionStmt.all();

        return {
            ...fulfillment,
            evidence,
            versions
        };
    }
};
