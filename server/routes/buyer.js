import express from 'express';
import db from '../db/database.js';

const router = express.Router();
router.get('/', (req, res) => {
    try {
        const stmt = db.prepare('SELECT * FROM buyers ORDER BY name');
        const buyers = stmt.all();

        res.json({
            success: true,
            count: buyers.length,
            data: buyers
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
        const stmt = db.prepare('SELECT * FROM buyers WHERE id = ?');
        const buyer = stmt.get(parseInt(req.params.id));

        if (!buyer) {
            return res.status(404).json({
                success: false,
                error: 'Buyer not found'
            });
        }

        res.json({
            success: true,
            data: buyer
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

router.get('/factories', (req, res) => {
    try {
        const stmt = db.prepare('SELECT * FROM factories ORDER BY name');
        const factories = stmt.all();

        res.json({
            success: true,
            count: factories.length,
            data: factories
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

export default router;
