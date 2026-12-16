import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  getWeeklyTasks,
  updateTask,
  updateTaskStatus,
} from '../controllers/taskController.js';

const router = Router();

router.get('/weeks', getWeeklyTasks);
router.get('/', getTasks);
router.post('/', createTask);
router.get('/:id', getTaskById);
router.put('/:id', updateTask);
router.patch('/:id/status', updateTaskStatus);
router.delete('/:id', deleteTask);

export default router;
