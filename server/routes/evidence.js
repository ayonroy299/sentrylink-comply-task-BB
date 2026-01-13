import express from 'express';
import { Evidence } from '../models/Evidence.js';
import { AccessControl } from '../services/accessControl.js';

const router = express.Router();
router.get('/:id', (req, res) => {
    try {
        const evidence_id = parseInt(req.params.id);
        const buyer_id = req.query.buyer_id ? parseInt(req.query.buyer_id) : null;

        let evidence;

        if (buyer_id) {
            evidence = Evidence.getWithAccessibleVersions(evidence_id, buyer_id);

            if (!evidence) {
                return res.status(403).json({
                    success: false,
                    error: 'You do not have access to this evidence'
                });
            }
        } else {
            evidence = Evidence.getWithVersions(evidence_id);

            if (!evidence) {
                return res.status(404).json({
                    success: false,
                    error: 'Evidence not found'
                });
            }
        }

        res.json({
            success: true,
            data: evidence
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

router.get('/', (req, res) => {
    try {
        const factory_id = req.query.factory_id ? parseInt(req.query.factory_id) : null;

        if (!factory_id) {
            return res.status(400).json({
                success: false,
                error: 'factory_id query parameter is required'
            });
        }

        const evidenceList = Evidence.findByFactoryId(factory_id);

        res.json({
            success: true,
            count: evidenceList.length,
            data: evidenceList
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

export default router;
