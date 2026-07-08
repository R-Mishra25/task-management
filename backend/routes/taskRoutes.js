import { Router } from 'express';
import {
  create,
  list,
  getOne,
  update,
  remove,
  archive,
  restore,
  setStatus,
  setPriority,
  duplicate,
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createTaskSchema,
  updateTaskSchema,
  taskIdParamSchema,
  updateStatusSchema,
  updatePrioritySchema,
  taskQuerySchema,
} from '../validators/taskValidators.js';

const router = Router();

router.use(protect);

router.route('/').get(validate(taskQuerySchema), list).post(validate(createTaskSchema), create);

router.get('/:id', validate(taskIdParamSchema), getOne);
router.put('/:id', validate(updateTaskSchema), update);
router.delete('/:id', validate(taskIdParamSchema), remove);

router.patch('/:id/archive', validate(taskIdParamSchema), archive);
router.patch('/:id/restore', validate(taskIdParamSchema), restore);
router.patch('/:id/status', validate(updateStatusSchema), setStatus);
router.patch('/:id/priority', validate(updatePrioritySchema), setPriority);
router.post('/:id/duplicate', validate(taskIdParamSchema), duplicate);

export default router;
