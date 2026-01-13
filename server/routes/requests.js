import express from 'express';
import { Request } from '../models/Request.js';
import { FulfillmentService } from '../services/fulfillmentService.js';

const router = express.Router();
router.get('/', (req, res) => {
    try {
        const { buyer_id, status } = req.query;

        const filters = {};
        if (buyer_id) filters.buyer_id = parseInt(buyer_id);
        if (status) filters.status = status;

        const requests = Request.findAll(filters);

        res.json({
            success: true,
            count: requests.length,
            data: requests
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

router.get('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const request = Request.getWithFulfillments(parseInt(id));

        if (!request) {
            return res.status(404).json({
                success: false,
                error: 'Request not found'
            });
        }

        res.json({
            success: true,
            data: request
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

router.post('/', (req, res) => {
    try {
        const { buyer_id, doc_type, due_date } = req.body;

        if (!buyer_id || !doc_type) {
            return res.status(400).json({
                success: false,
                error: 'buyer_id and doc_type are required'
            });
        }

        const request = Request.create({ buyer_id, doc_type, due_date });

        res.status(201).json({
            success: true,
            message: 'Request created successfully',
            data: request
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

router.post('/:id/fulfill', (req, res) => {
    try {
        const request_id = parseInt(req.params.id);
        const { evidence_id, shared_version_ids } = req.body;

        if (!evidence_id || !shared_version_ids) {
            return res.status(400).json({
                success: false,
                error: 'evidence_id and shared_version_ids are required'
            });
        }

        if (!Array.isArray(shared_version_ids) || shared_version_ids.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'shared_version_ids must be a non-empty array'
            });
        }

        const fulfillment = FulfillmentService.fulfillRequest(
            request_id,
            evidence_id,
            shared_version_ids
        );

        res.status(201).json({
            success: true,
            message: 'Request fulfilled successfully',
            data: fulfillment
        });
    } catch (error) {
        console.error('Fulfillment error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

router.patch('/:id/status', (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status || !['pending', 'fulfilled', 'overdue'].includes(status)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid status. Must be: pending, fulfilled, or overdue'
            });
        }

        const request = Request.updateStatus(parseInt(id), status);

        res.json({
            success: true,
            message: 'Status updated successfully',
            data: request
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

export default router;
