import mongoose from 'mongoose';

export const PROJECT_STATUSES = ['active', 'archived'];

const userReference = { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true };

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: true },
    // Never changes, because issue keys such as BT-1 are built from it.
    key: { type: String, required: true, unique: true, immutable: true },
    description: { type: String, trim: true, default: '' },
    owner: userReference,
    members: [userReference],
    status: { type: String, enum: PROJECT_STATUSES, required: true, default: 'active' },
  },
  { timestamps: true },
);

export const Project = mongoose.model('Project', projectSchema);
