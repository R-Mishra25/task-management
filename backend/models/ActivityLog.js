import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      default: null,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'created_task',
        'updated_task',
        'deleted_task',
        'archived_task',
        'restored_task',
        'changed_priority',
        'changed_status',
        'completed_task',
        'duplicated_task',
        'cancelled_task',
        'updated_notes',
      ],
    },
    oldValue: {
      type: String,
      default: null,
    },
    newValue: {
      type: String,
      default: null,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

activityLogSchema.index({ userId: 1, timestamp: -1 });
activityLogSchema.index({ userId: 1, taskId: 1 });

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
