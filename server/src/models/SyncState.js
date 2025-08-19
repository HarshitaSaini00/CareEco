import mongoose from 'mongoose';

const SyncStateSchema = new mongoose.Schema(
  {
    // key can be 'default' or a composite of directions/tables
    key: { type: String, required: true, unique: true },
    lastLocalToCloudSyncAt: { type: Date, default: null },
    lastCloudToLocalSyncAt: { type: Date, default: null },
    config: {
      type: Object,
      default: {
        // 'both' | 'local_to_cloud' | 'cloud_to_local'
        direction: 'both',
        // 'last_write_wins' | 'cloud_wins' | 'local_wins'
        conflictPolicy: 'last_write_wins',
        // cron string or intervalMs
        schedule: { cron: null, intervalMs: 30_000 },
      },
    },
  },
  { collection: 'sync_state' }
);

export const SyncState = mongoose.model('SyncState', SyncStateSchema);


