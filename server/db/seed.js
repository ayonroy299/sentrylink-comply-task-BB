import db from './database.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export function initializeDatabase() {
    console.log('🗄️  Initializing database...');

    const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf-8');
    db.exec(schema);

    console.log('✅ Database schema created');
}

export function seedDatabase() {
    console.log('🌱 Seeding database...');

    db.exec('DELETE FROM fulfillments');
    db.exec('DELETE FROM evidence_versions');
    db.exec('DELETE FROM evidence');
    db.exec('DELETE FROM requests');
    db.exec('DELETE FROM buyers');
    db.exec('DELETE FROM factories');

    // Reset AUTO_INCREMENT sequences to start from 1
    db.exec('DELETE FROM sqlite_sequence');

    const insertBuyer = db.prepare('INSERT INTO buyers (name, company) VALUES (?, ?)');
    insertBuyer.run('Ayon Roy', 'Global Info-Tech Services Limited');
    insertBuyer.run('Md Nuruzzaman', 'Tech Solutions BD');

    const insertFactory = db.prepare('INSERT INTO factories (name) VALUES (?)');
    insertFactory.run('SentryLink Comply');
    insertFactory.run('Bangladeshi IT');

    const insertEvidence = db.prepare(
        'INSERT INTO evidence (factory_id, doc_name, doc_type, status, expiry) VALUES (?, ?, ?, ?, ?)'
    );
    insertEvidence.run(1, 'ISO 9001 Certificate', 'ISO 9001', 'active', '2025-12-31');
    insertEvidence.run(1, 'Deiloitte Bangladesh', 'Deloitte', 'active', '2026-06-01');
    insertEvidence.run(1, 'KPMG Advisory Services Limited', 'KASL', 'active', '2027-03-07');
    insertEvidence.run(2, 'Qasem & Co.', 'EY', 'active', '2024-09-10');

    const insertVersion = db.prepare(
        'INSERT INTO evidence_versions (evidence_id, version_number, uploader, notes, file_url, file_size) VALUES (?, ?, ?, ?, ?, ?)'
    );
    insertVersion.run(1, 1, 'Md. Selim Reja', 'Initial certification', '/uploads/iso9001_v1.pdf', 245678);
    insertVersion.run(1, 2, 'Md. Selim Reja', 'Annual recertification', '/uploads/iso9001_v2.pdf', 251234);
    insertVersion.run(1, 3, 'Md. Hasnain', 'Updated with new scope', '/uploads/iso9001_v3.pdf', 267890);

    insertVersion.run(2, 1, 'Firos', 'Q1 2025 audit', '/uploads/bsci_v1.pdf', 189456);
    insertVersion.run(2, 2, 'Firos', 'Q3 2025 audit - improved rating', '/uploads/bsci_v2.pdf', 195678);

    insertVersion.run(3, 1, 'Naweed Islam', 'Product line A certification', '/uploads/ce_v1.pdf', 123456);

    insertVersion.run(4, 1, 'Mehedi Islam', 'Initial certification', '/uploads/sa8000_v1.pdf', 234567);
    insertVersion.run(4, 2, 'Mehedi Islam', 'Renewal certification', '/uploads/sa8000_v2.pdf', 238901);

    const insertRequest = db.prepare(
        'INSERT INTO requests (buyer_id, doc_type, due_date, status) VALUES (?, ?, ?, ?)'
    );
    insertRequest.run(1, 'ISO 9001', '2025-12-31', 'pending');
    insertRequest.run(1, 'Deloitte', '2026-06-01', 'pending');
    insertRequest.run(2, 'KASL', '2027-03-07', 'pending');
    insertRequest.run(2, 'EY', '2024-09-10', 'pending');

    console.log('✅ Database seeded with sample data');
    console.log('   - 2 buyers, 2 factories');
    console.log('   - 4 evidence documents with 8 versions');
    console.log('   - 4 pending requests');
}


export function getDatabaseStats() {
    const buyers = db.prepare('SELECT COUNT(*) as count FROM buyers').get();
    const factories = db.prepare('SELECT COUNT(*) as count FROM factories').get();
    const requests = db.prepare('SELECT COUNT(*) as count FROM requests').get();
    const evidence = db.prepare('SELECT COUNT(*) as count FROM evidence').get();
    const versions = db.prepare('SELECT COUNT(*) as count FROM evidence_versions').get();
    const fulfillments = db.prepare('SELECT COUNT(*) as count FROM fulfillments').get();

    return {
        buyers: buyers.count,
        factories: factories.count,
        requests: requests.count,
        evidence: evidence.count,
        versions: versions.count,
        fulfillments: fulfillments.count
    };
}
