import db from '../db/database.js';


export const AccessControl = {
    canBuyerAccessVersion(buyer_id, version_id) {
        const stmt = db.prepare(`
      SELECT COUNT(*) as count
      FROM fulfillments f
      JOIN requests r ON f.request_id = r.id
      WHERE r.buyer_id = ?
        AND f.shared_version_ids LIKE '%' || ? || '%'
    `);

        const result = stmt.get(buyer_id, version_id);
        return result.count > 0;
    },

    getAccessibleVersionIds(buyer_id, evidence_id) {
        const stmt = db.prepare(`
      SELECT f.shared_version_ids
      FROM fulfillments f
      JOIN requests r ON f.request_id = r.id
      WHERE r.buyer_id = ? AND f.evidence_id = ?
    `);

        const fulfillments = stmt.all(buyer_id, evidence_id);

        const versionIds = new Set();
        fulfillments.forEach(f => {
            const ids = JSON.parse(f.shared_version_ids || '[]');
            ids.forEach(id => versionIds.add(id));
        });

        return Array.from(versionIds);
    },

    getAccessibleEvidenceIds(buyer_id) {
        const stmt = db.prepare(`
      SELECT DISTINCT f.evidence_id
      FROM fulfillments f
      JOIN requests r ON f.request_id = r.id
      WHERE r.buyer_id = ?
    `);

        const results = stmt.all(buyer_id);
        return results.map(r => r.evidence_id);
    },

    canBuyerAccessEvidence(buyer_id, evidence_id) {
        const versionIds = this.getAccessibleVersionIds(buyer_id, evidence_id);
        return versionIds.length > 0;
    },

    filterEvidenceForBuyer(buyer_id, evidenceList) {
        const accessibleIds = this.getAccessibleEvidenceIds(buyer_id);
        return evidenceList.filter(e => accessibleIds.includes(e.id));
    }
};
