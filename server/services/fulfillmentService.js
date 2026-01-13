import { Fulfillment } from '../models/Fulfillment.js';


export const FulfillmentService = {
    fulfillRequest(request_id, evidence_id, shared_version_ids) {
        if (!request_id || !evidence_id) {
            throw new Error('request_id and evidence_id are required');
        }

        if (!shared_version_ids || !Array.isArray(shared_version_ids) || shared_version_ids.length === 0) {
            throw new Error('shared_version_ids must be a non-empty array');
        }
        const fulfillment = Fulfillment.create({
            request_id,
            evidence_id,
            shared_version_ids
        });

        return Fulfillment.getWithDetails(fulfillment.id);
    },
    getFulfillmentsForRequest(request_id) {
        return Fulfillment.findByRequestId(request_id);
    }
};
