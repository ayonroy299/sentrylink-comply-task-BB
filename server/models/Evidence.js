import db from '../db/database.js';

export const Evidence = {
    findById(id) {
        const stmt = db.prepare('SELECT * FROM evidence WHERE id = ?');
        return stmt.get(id);
    },

    findByFactoryId(factory_id) {
        const stmt = db.prepare('SELECT * FROM evidence WHERE factory_id = ? ORDER BY created_at DESC');
        return stmt.all(factory_id);
    },

    getWithVersions(id) {
        const evidence = this.findById(id);
        if (!evidence) return null;

        const stmt = db.prepare(`
      SELECT * FROM evidence_versions
      WHERE evidence_id = ?
      ORDER BY version_number DESC
    `);

        const versions = stmt.all(id);

        return {
            ...evidence,
            versions
        };
    },

    getWithAccessibleVersions(evidence_id, buyer_id) {
        const evidence = this.findById(evidence_id);
        if (!evidence) return null;

        const stmt = db.prepare(`
      SELECT f.shared_version_ids
      FROM fulfillments f
      JOIN requests r ON f.request_id = r.id
      WHERE f.evidence_id = ? AND r.buyer_id = ?
    `);

        const fulfillments = stmt.all(evidence_id, buyer_id);

        const accessibleVersionIds = new Set();
        fulfillments.forEach(f => {
            const versionIds = JSON.parse(f.shared_version_ids || '[]');
            versionIds.forEach(id => accessibleVersionIds.add(id));
        });

        if (accessibleVersionIds.size === 0) {
            return null;
        }

        const versionStmt = db.prepare(`
      SELECT * FROM evidence_versions
      WHERE evidence_id = ? AND id IN (${[...accessibleVersionIds].join(',')})
      ORDER BY version_number DESC
    `);

        const versions = versionStmt.all(evidence_id);

        return {
            ...evidence,
            versions,
            accessible_version_count: versions.length
        };
    }
};

export const EvidenceVersion = {
    findById(id) {
        const stmt = db.prepare('SELECT * FROM evidence_versions WHERE id = ?');
        return stmt.get(id);
    },

    create({ evidence_id, version_number, uploader, notes, file_url, file_size }) {
        const stmt = db.prepare(`
      INSERT INTO evidence_versions (evidence_id, version_number, uploader, notes, file_url, file_size)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
        const result = stmt.run(evidence_id, version_number, uploader, notes, file_url, file_size || 0);
        return this.findById(result.lastInsertRowid);
    },

    getLatest(evidence_id) {
        const stmt = db.prepare(`
      SELECT * FROM evidence_versions
      WHERE evidence_id = ?
      ORDER BY version_number DESC
      LIMIT 1
    `);
        return stmt.get(evidence_id);
    }
};
