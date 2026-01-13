CREATE TABLE IF NOT EXISTS buyers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  company TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS factories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  buyer_id INTEGER NOT NULL,
  doc_type TEXT NOT NULL,
  due_date TEXT,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'fulfilled', 'overdue')),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(buyer_id) REFERENCES buyers(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS evidence (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  factory_id INTEGER NOT NULL,
  doc_name TEXT NOT NULL,
  doc_type TEXT NOT NULL,
  status TEXT DEFAULT 'active' CHECK(status IN ('active', 'expired', 'pending')),
  expiry TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(factory_id) REFERENCES factories(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS evidence_versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  evidence_id INTEGER NOT NULL,
  version_number INTEGER NOT NULL,
  uploaded_at TEXT DEFAULT CURRENT_TIMESTAMP,
  uploader TEXT,
  notes TEXT NOT NULL,
  file_url TEXT,
  file_size INTEGER DEFAULT 0,
  FOREIGN KEY(evidence_id) REFERENCES evidence(id) ON DELETE CASCADE,
  UNIQUE(evidence_id, version_number)
);

CREATE TABLE IF NOT EXISTS fulfillments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id INTEGER NOT NULL,
  evidence_id INTEGER NOT NULL,
  fulfilled_at TEXT DEFAULT CURRENT_TIMESTAMP,
  shared_version_ids TEXT NOT NULL,
  FOREIGN KEY(request_id) REFERENCES requests(id) ON DELETE CASCADE,
  FOREIGN KEY(evidence_id) REFERENCES evidence(id) ON DELETE CASCADE,
  UNIQUE(request_id, evidence_id)
);

CREATE INDEX IF NOT EXISTS idx_requests_buyer ON requests(buyer_id);
CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status);
CREATE INDEX IF NOT EXISTS idx_evidence_factory ON evidence(factory_id);
CREATE INDEX IF NOT EXISTS idx_evidence_type ON evidence(doc_type);
CREATE INDEX IF NOT EXISTS idx_versions_evidence ON evidence_versions(evidence_id);
CREATE INDEX IF NOT EXISTS idx_fulfillments_request ON fulfillments(request_id);
