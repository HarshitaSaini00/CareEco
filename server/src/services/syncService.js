import { LocalItem, CloudItem } from '../models/Item.js';
import { SyncState } from '../models/SyncState.js';

function pickWinner(localDoc, cloudDoc, conflictPolicy) {
  if (conflictPolicy === 'cloud_wins') return 'cloud';
  if (conflictPolicy === 'local_wins') return 'local';
  const localUpdated = localDoc?.updatedAt ? new Date(localDoc.updatedAt).getTime() : 0;
  const cloudUpdated = cloudDoc?.updatedAt ? new Date(cloudDoc.updatedAt).getTime() : 0;
  return localUpdated >= cloudUpdated ? 'local' : 'cloud';
}

export async function ensureDefaultSyncState() {
  const existing = await SyncState.findOne({ key: 'default' });
  if (!existing) {
    await SyncState.create({ key: 'default' });
  }
}

export async function getSyncConfig() {
  const state = await SyncState.findOne({ key: 'default' });
  return state?.config || {
    direction: 'both',
    conflictPolicy: 'last_write_wins',
    schedule: { cron: null, intervalMs: 30_000 },
  };
}

export async function updateSyncConfig(newConfig) {
  const state = await SyncState.findOneAndUpdate(
    { key: 'default' },
    { $set: { config: newConfig } },
    { upsert: true, new: true }
  );
  return state.config;
}

async function upsert(targetModel, sourceDoc, updatedBy) {
  const update = {
    data: sourceDoc.data,
    updatedAt: sourceDoc.updatedAt || new Date(),
    lastUpdatedBy: updatedBy,
    deleted: !!sourceDoc.deleted,
  };
  await targetModel.updateOne(
    { externalId: sourceDoc.externalId },
    { $set: update, $setOnInsert: { externalId: sourceDoc.externalId } },
    { upsert: true }
  );
}

export async function syncLocalToCloud(since) {
  const filter = since ? { updatedAt: { $gt: since } } : {};
  const changed = await LocalItem.find(filter).lean();
  for (const local of changed) {
    const cloud = await CloudItem.findOne({ externalId: local.externalId });
    if (!cloud) {
      await upsert(CloudItem, local, 'local');
      continue;
    }
    const { conflictPolicy } = await getSyncConfig();
    if (new Date(local.updatedAt) > new Date(cloud.updatedAt)) {
      await upsert(CloudItem, local, 'local');
    } else if (new Date(local.updatedAt).getTime() === new Date(cloud.updatedAt).getTime()) {
      // equal timestamps: use policy
      const winner = pickWinner(local, cloud.toObject(), conflictPolicy);
      if (winner === 'local') await upsert(CloudItem, local, 'local');
      else await upsert(LocalItem, cloud, 'cloud');
    }
  }
  await SyncState.updateOne(
    { key: 'default' },
    { $set: { lastLocalToCloudSyncAt: new Date() } },
    { upsert: true }
  );
}

export async function syncCloudToLocal(since) {
  const filter = since ? { updatedAt: { $gt: since } } : {};
  const changed = await CloudItem.find(filter).lean();
  for (const cloud of changed) {
    const local = await LocalItem.findOne({ externalId: cloud.externalId });
    if (!local) {
      await upsert(LocalItem, cloud, 'cloud');
      continue;
    }
    const { conflictPolicy } = await getSyncConfig();
    if (new Date(cloud.updatedAt) > new Date(local.updatedAt)) {
      await upsert(LocalItem, cloud, 'cloud');
    } else if (new Date(cloud.updatedAt).getTime() === new Date(local.updatedAt).getTime()) {
      const winner = pickWinner(local.toObject(), cloud, conflictPolicy);
      if (winner === 'cloud') await upsert(LocalItem, cloud, 'cloud');
      else await upsert(CloudItem, local, 'local');
    }
  }
  await SyncState.updateOne(
    { key: 'default' },
    { $set: { lastCloudToLocalSyncAt: new Date() } },
    { upsert: true }
  );
}

export async function syncBidirectional() {
  const state = await SyncState.findOne({ key: 'default' }).lean();
  const lastL2C = state?.lastLocalToCloudSyncAt || null;
  const lastC2L = state?.lastCloudToLocalSyncAt || null;
  await Promise.all([syncLocalToCloud(lastL2C), syncCloudToLocal(lastC2L)]);
}


