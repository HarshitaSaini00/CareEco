import mongoose from 'mongoose';

const baseFields = {
  externalId: { type: String, required: true, unique: true },
  data: { type: mongoose.Schema.Types.Mixed, default: {} },
  updatedAt: { type: Date, default: () => new Date(), index: true },
  // who updated last; 'local' or 'cloud'
  lastUpdatedBy: { type: String, enum: ['local', 'cloud'], required: true },
  // optional deletion flag
  deleted: { type: Boolean, default: false }
};

const LocalItemSchema = new mongoose.Schema(baseFields, { collection: 'local_items' });
const CloudItemSchema = new mongoose.Schema(baseFields, { collection: 'cloud_items' });

// externalId has unique:true above; no need to add duplicate index

export const LocalItem = mongoose.model('LocalItem', LocalItemSchema);
export const CloudItem = mongoose.model('CloudItem', CloudItemSchema);


