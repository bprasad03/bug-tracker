import mongoose from 'mongoose';

const projectCounterSchema = new mongoose.Schema({
  _id: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  lastNumber: { type: Number, required: true },
});

export const ProjectCounter = mongoose.model('ProjectCounter', projectCounterSchema);
