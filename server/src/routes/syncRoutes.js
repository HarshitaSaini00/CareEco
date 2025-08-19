import { Router } from 'express';
import { CloudItem, LocalItem } from '../models/Item.js';
import { getSyncConfig, updateSyncConfig } from '../services/syncService.js';
import { overwriteLocalFromCloud } from '../services/utilities.js';
import { runSyncOnce, scheduleSyncFromConfig } from '../services/scheduler.js';

export const router = Router();

router.get('/config', async (_req, res) => {
  const cfg = await getSyncConfig();
  res.json(cfg);
});

router.post('/config', async (req, res) => {
  const cfg = await updateSyncConfig(req.body || {});
  await scheduleSyncFromConfig();
  res.json(cfg);
});

router.post('/run', async (_req, res) => {
  await runSyncOnce();
  res.json({ ok: true });
});

// Sample CRUD endpoints to simulate data changes
router.post('/local', async (req, res) => {
  const { externalId, data, deleted } = req.body;
  const doc = await LocalItem.findOneAndUpdate(
    { externalId },
    {
      $set: {
        data: data ?? {},
        deleted: !!deleted,
        updatedAt: new Date(),
        lastUpdatedBy: 'local',
      },
      $setOnInsert: { externalId },
    },
    { new: true, upsert: true }
  );
  res.json(doc);
});

router.post('/cloud', async (req, res) => {
  const { externalId, data, deleted } = req.body;
  const doc = await CloudItem.findOneAndUpdate(
    { externalId },
    {
      $set: {
        data: data ?? {},
        deleted: !!deleted,
        updatedAt: new Date(),
        lastUpdatedBy: 'cloud',
      },
      $setOnInsert: { externalId },
    },
    { new: true, upsert: true }
  );
  res.json(doc);
});

router.get('/local', async (_req, res) => {
  const items = await LocalItem.find().lean();
  res.json(items);
});

router.get('/cloud', async (_req, res) => {
  const items = await CloudItem.find().lean();
  res.json(items);
});

// Optional: overwrite local with cloud contents
router.post('/overwrite-local-from-cloud', async (_req, res) => {
  const result = await overwriteLocalFromCloud();
  res.json(result);
});


