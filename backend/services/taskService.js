import { Task } from '../models/Task.js';
import { ActivityLog } from '../models/ActivityLog.js';

async function logActivity(userId, taskId, action, oldValue = null, newValue = null) {
  await ActivityLog.create({ userId, taskId, action, oldValue, newValue });
}

export async function createTask(userId, taskData) {
  const task = await Task.create({ userId, ...taskData });

  if (task.status === 'Completed') {
    task.completedAt = new Date();
    await task.save();
  }

  await logActivity(userId, task._id, 'created_task', null, task.title);
  if (task.status !== 'Pending') {
    await logActivity(userId, task._id, 'changed_status', 'Pending', task.status);
  }
  if (task.priority !== 'Medium') {
    await logActivity(userId, task._id, 'changed_priority', 'Medium', task.priority);
  }

  return task;
}

export async function getTasks(userId, filters) {
  const {
    search,
    status,
    priority,
    category,
    archived,
    sortBy,
    startDate,
    endDate,
    page,
    limit,
  } = filters;

  const query = { userId };

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
    ];
  }

  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (category) query.category = category;
  if (archived !== undefined) query.archived = archived;

  if (startDate || endDate) {
    query.dueDate = {};
    if (startDate) query.dueDate.$gte = new Date(startDate);
    if (endDate) query.dueDate.$lte = new Date(endDate);
  }

  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    dueDate: { dueDate: 1 },
    priority: { priority: 1 },
    recentlyUpdated: { updatedAt: -1 },
  };

  const skip = (page - 1) * limit;
  const [tasks, total] = await Promise.all([
    Task.find(query).sort(sortOptions[sortBy] || sortOptions.newest).skip(skip).limit(limit),
    Task.countDocuments(query),
  ]);

  return { tasks, total, page, pages: Math.ceil(total / limit) };
}

export async function getTaskById(userId, taskId) {
  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }
  return task;
}

export async function updateTask(userId, taskId, updateData) {
  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  const oldStatus = task.status;
  const oldPriority = task.priority;

  Object.assign(task, updateData);

  if (updateData.status === 'Completed' && oldStatus !== 'Completed') {
    task.completedAt = new Date();
  } else if (updateData.status && updateData.status !== 'Completed') {
    task.completedAt = null;
  }

  await task.save();

  await logActivity(userId, task._id, 'updated_task', null, task.title);

  if (updateData.status && oldStatus !== task.status) {
    await logActivity(userId, task._id, 'changed_status', oldStatus, task.status);
    if (task.status === 'Completed') {
      await logActivity(userId, task._id, 'completed_task', null, task.title);
    }
  }

  if (updateData.priority && oldPriority !== task.priority) {
    await logActivity(userId, task._id, 'changed_priority', oldPriority, task.priority);
  }

  if (updateData.notes !== undefined) {
    await logActivity(userId, task._id, 'updated_notes', null, null);
  }

  return task;
}

export async function deleteTask(userId, taskId) {
  const task = await Task.findOneAndDelete({ _id: taskId, userId });
  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }
  await logActivity(userId, null, 'deleted_task', task.title, null);
  return task;
}

export async function archiveTask(userId, taskId) {
  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }
  task.archived = true;
  await task.save();
  await logActivity(userId, task._id, 'archived_task', null, task.title);
  return task;
}

export async function restoreTask(userId, taskId) {
  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }
  task.archived = false;
  await task.save();
  await logActivity(userId, task._id, 'restored_task', null, task.title);
  return task;
}

export async function updateStatus(userId, taskId, newStatus) {
  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  const oldStatus = task.status;
  task.status = newStatus;

  if (newStatus === 'Completed') {
    task.completedAt = new Date();
  } else {
    task.completedAt = null;
  }

  await task.save();

  if (oldStatus !== newStatus) {
    await logActivity(userId, task._id, 'changed_status', oldStatus, newStatus);
    if (newStatus === 'Completed') {
      await logActivity(userId, task._id, 'completed_task', null, task.title);
    }
    if (newStatus === 'Cancelled') {
      await logActivity(userId, task._id, 'cancelled_task', null, task.title);
    }
  }

  return task;
}

export async function updatePriority(userId, taskId, newPriority) {
  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  const oldPriority = task.priority;
  task.priority = newPriority;
  await task.save();

  if (oldPriority !== newPriority) {
    await logActivity(userId, task._id, 'changed_priority', oldPriority, newPriority);
  }

  return task;
}

export async function duplicateTask(userId, taskId) {
  const original = await Task.findOne({ _id: taskId, userId });
  if (!original) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  const copy = await Task.create({
    userId,
    title: `${original.title} (Copy)`,
    description: original.description,
    category: original.category,
    priority: original.priority,
    status: 'Pending',
    startDate: original.startDate,
    dueDate: original.dueDate,
    notes: original.notes,
    archived: false,
  });

  await logActivity(userId, copy._id, 'duplicated_task', original.title, copy.title);
  return copy;
}
