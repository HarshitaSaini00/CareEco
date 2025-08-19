import cron from 'node-cron';
import { ensureDefaultSyncState, getSyncConfig, syncBidirectional, syncCloudToLocal, syncLocalToCloud } from './syncService.js';

let intervalHandle = null;
let cronHandle = null;

export async function runSyncOnce() {
  const config = await getSyncConfig();
  if (config.direction === 'local_to_cloud') return syncLocalToCloud();
  if (config.direction === 'cloud_to_local') return syncCloudToLocal();
  return syncBidirectional();
}

export async function scheduleSyncFromConfig() {
  await ensureDefaultSyncState();
  const config = await getSyncConfig();

  if (intervalHandle) {
    clearInterval(intervalHandle);
    intervalHandle = null;
  }
  if (cronHandle) {
    cronHandle.stop();
    cronHandle = null;
  }

  if (config?.schedule?.cron) {
    cronHandle = cron.schedule(config.schedule.cron, () => {
      runSyncOnce().catch((err) => console.error('Scheduled sync (cron) failed', err));
    });
    cronHandle.start();
  } else {
    const intervalMs = config?.schedule?.intervalMs ?? 30_000;
    intervalHandle = setInterval(() => {
      runSyncOnce().catch((err) => console.error('Scheduled sync (interval) failed', err));
    }, intervalMs);
  }
}


