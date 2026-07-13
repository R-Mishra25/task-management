import mongoose from 'mongoose';

const VALID_STATUSES = ['Pending', 'In Progress', 'Completed', 'Cancelled'];
const VALID_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const VALID_CATEGORIES = [
  'Study',
  'Development',
  'Office',
  'Personal',
  'Health',
  'Finance',
  'Others',
];

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title must be at most 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description must be at most 2000 characters'],
      default: '',
    },
    category: {
      type: String,
      enum: {
        values: VALID_CATEGORIES,
        message: 'Category must be one of: ' + VALID_CATEGORIES.join(', '),
      },
      default: 'Others',
    },
    priority: {
      type: String,
      enum: {
        values: VALID_PRIORITIES,
        message: 'Priority must be one of: ' + VALID_PRIORITIES.join(', '),
      },
      default: 'Medium',
    },
    status: {
      type: String,
      enum: {
        values: VALID_STATUSES,
        message: 'Status must be one of: ' + VALID_STATUSES.join(', '),
      },
      default: 'Pending',
    },
    startDate: {
      type: Date,
      default: null,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [5000, 'Notes must be at most 5000 characters'],
      default: '',
    },
    archived: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

taskSchema.index({ userId: 1, status: 1 });
taskSchema.index({ userId: 1, priority: 1 });
taskSchema.index({ userId: 1, category: 1 });
taskSchema.index({ userId: 1, dueDate: 1 });
taskSchema.index({ userId: 1, archived: 1 });
taskSchema.index({ userId: 1, completedAt: -1 });
taskSchema.index({ userId: 1, archived: 1, status: 1, dueDate: 1 });
taskSchema.index({ userId: 1, createdAt: -1 });

export const Task = mongoose.model('Task', taskSchema);
export { VALID_STATUSES, VALID_PRIORITIES, VALID_CATEGORIES };
