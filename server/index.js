import express from 'express';
import cors from 'cors';
import { initializeDatabase, seedDatabase, getDatabaseStats } from './db/seed.js';
import requestsRouter from './routes/requests.js';
import evidenceRouter from './routes/evidence.js';
import buyerRouter from './routes/buyer.js';

const app = express();
app.use(cors());
app.use(express.json());

console.log('🚀 Starting SentryLink Comply Backend (Task BB)...');
initializeDatabase();
seedDatabase();

app.use('/api/requests', requestsRouter);
app.use('/api/evidence', evidenceRouter);
app.use('/api/buyers', buyerRouter);

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/stats', (req, res) => {
  try {
    const stats = getDatabaseStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
  console.log(`📊 Database stats: GET /api/stats`);
  console.log(`📝 Requests API: /api/requests`);
  console.log(`📄 Evidence API: /api/evidence`);
  console.log(`👤 Buyers API: /api/buyers`);
});

export default app;
