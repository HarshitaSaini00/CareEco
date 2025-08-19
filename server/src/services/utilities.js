import { LocalItem, CloudItem } from '../models/Item.js';

export async function overwriteLocalFromCloud() {
  const cloudItems = await CloudItem.find().lean();
  const ops = cloudItems.map((doc) => ({
    updateOne: {
      filter: { externalId: doc.externalId },
      update: {
        $set: {
          data: doc.data,
          updatedAt: new Date(),
          lastUpdatedBy: 'cloud',
          deleted: !!doc.deleted,
        },
        $setOnInsert: { externalId: doc.externalId },
      },
      upsert: true,
    },
  }));
  if (ops.length) await LocalItem.bulkWrite(ops);
  return { ok: true, overwritten: ops.length };
}


