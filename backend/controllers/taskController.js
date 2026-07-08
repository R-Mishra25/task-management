import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  archiveTask,
  restoreTask,
  updateStatus,
  updatePriority,
  duplicateTask,
} from '../services/taskService.js';

export async function create(req, res, next) {
  try {
    const task = await createTask(req.user._id, req.body);
    res.status(201).json({ message: 'Task created successfully', task });
  } catch (error) {
    next(error);
  }
}

export async function list(req, res, next) {
  try {
    const result = await getTasks(req.user._id, req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getOne(req, res, next) {
  try {
    const task = await getTaskById(req.user._id, req.params.id);
    res.json({ task });
  } catch (error) {
    next(error);
  }
}

export async function update(req, res, next) {
  try {
    const task = await updateTask(req.user._id, req.params.id, req.body);
    res.json({ message: 'Task updated successfully', task });
  } catch (error) {
    next(error);
  }
}

export async function remove(req, res, next) {
  try {
    await deleteTask(req.user._id, req.params.id);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
}

export async function archive(req, res, next) {
  try {
    const task = await archiveTask(req.user._id, req.params.id);
    res.json({ message: 'Task archived successfully', task });
  } catch (error) {
    next(error);
  }
}

export async function restore(req, res, next) {
  try {
    const task = await restoreTask(req.user._id, req.params.id);
    res.json({ message: 'Task restored successfully', task });
  } catch (error) {
    next(error);
  }
}

export async function setStatus(req, res, next) {
  try {
    const task = await updateStatus(req.user._id, req.params.id, req.body.status);
    res.json({ message: 'Status updated successfully', task });
  } catch (error) {
    next(error);
  }
}

export async function setPriority(req, res, next) {
  try {
    const task = await updatePriority(req.user._id, req.params.id, req.body.priority);
    res.json({ message: 'Priority updated successfully', task });
  } catch (error) {
    next(error);
  }
}

export async function duplicate(req, res, next) {
  try {
    const task = await duplicateTask(req.user._id, req.params.id);
    res.status(201).json({ message: 'Task duplicated successfully', task });
  } catch (error) {
    next(error);
  }
}
