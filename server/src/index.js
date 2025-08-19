import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { router as syncRouter } from './routes/syncRoutes.js';
import { scheduleSyncFromConfig } from './services/scheduler.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sync_assignment';

await mongoose.connect(MONGO_URI);

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/sync', syncRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
  scheduleSyncFromConfig();
});


