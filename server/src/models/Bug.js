import mongoose from 'mongoose';

export const STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
export const PRIORITIES = ['low', 'medium', 'high', 'critical'];
const FINISHED_STATUSES = ['resolved', 'closed'];

const commentSchema = new mongoose.Schema({
  author: { type: String, trim: true, required: [true, 'Author is required'] },
  text: {
    type: String,
    trim: true,
    required: [true, 'Comment text is required'],
    maxlength: [2000, 'Comment must be at most 2000 characters'],
  },
  createdAt: { type: Date, default: Date.now },
});

const bugSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      required: [true, 'Title is required'],
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [150, 'Title must be at most 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      required: [true, 'Description is required'],
      maxlength: [5000, 'Description must be at most 5000 characters'],
    },
    stepsToReproduce: { type: String, trim: true, default: '' },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: { values: STATUSES, message: `Status must be one of: ${STATUSES.join(', ')}` },
      default: 'open',
    },
    priority: {
      type: String,
      required: [true, 'Priority is required'],
      enum: { values: PRIORITIES, message: `Priority must be one of: ${PRIORITIES.join(', ')}` },
      default: 'medium',
    },
    reporter: { type: String, trim: true, required: [true, 'Reporter is required'] },
    assignee: { type: String, trim: true, default: '' },
    resolvedAt: { type: Date, default: null },
    comments: [commentSchema],
  },
  { timestamps: true },
);

bugSchema.pre('save', function updateResolvedAt() {
  if (!FINISHED_STATUSES.includes(this.status)) {
    this.resolvedAt = null;
  } else if (!this.resolvedAt) {
    // Moving from resolved to closed keeps the original date.
    this.resolvedAt = new Date();
  }
});

export const Bug = mongoose.model('Bug', bugSchema);
