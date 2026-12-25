import mongoose from 'mongoose';
import { nextIssueKey } from '../services/issueKeyService.js';
import { Project } from './Project.js';
import { User } from './User.js';

export const STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
export const PRIORITIES = ['low', 'medium', 'high', 'critical'];
export const FINISHED_STATUSES = ['resolved', 'closed'];

const userReference = { type: mongoose.Schema.Types.ObjectId, ref: 'User' };

/** Bugs go to admins, or to active developers who are members of the bug's project. */
async function canBeAssigned(userId, projectId) {
  const user = await User.findOne({ _id: userId, isActive: true }).select('role');
  if (user?.role === 'admin') return true;
  if (user?.role !== 'developer') return false;
  return !projectId || Boolean(await Project.exists({ _id: projectId, members: userId }));
}

const commentSchema = new mongoose.Schema({
  author: { ...userReference, required: true },
  text: {
    type: String,
    trim: true,
    required: [true, 'Comment text is required'],
    maxlength: [2000, 'Comment must be at most 2000 characters'],
  },
  createdAt: { type: Date, default: Date.now },
});

function isNewBug() {
  return this.isNew;
}

const bugSchema = new mongoose.Schema(
  {
    issueKey: { type: String, unique: true, sparse: true },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      // Bugs saved before projects existed can still be edited without one.
      required: [isNewBug, 'Project is required'],
    },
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
    stepsToReproduce: {
      type: String,
      trim: true,
      default: '',
      maxlength: [5000, 'Steps to reproduce must be at most 5000 characters'],
    },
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
    reporter: { ...userReference, required: true },
    assignee: {
      ...userReference,
      default: null,
      validate: {
        // Mongoose validates loaded fields too, so this runs on every save except comment saves,
        // which use validateModifiedOnly. An unfinished bug therefore cannot be reopened, edited
        // or given a project while it is assigned to someone who can no longer work on it.
        // Finished bugs skip the check, so they can still be closed and edited.
        validator(id) {
          return (
            id === null || FINISHED_STATUSES.includes(this.status) || canBeAssigned(id, this.project)
          );
        },
        message: 'Assignee must be an admin or a developer in the project',
      },
    },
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

// Runs after validation, so rejected bugs do not use up a number.
bugSchema.pre('save', async function addIssueKey() {
  if (this.project && !this.issueKey) {
    this.issueKey = await nextIssueKey(this.project);
  }
});

export const Bug = mongoose.model('Bug', bugSchema);
