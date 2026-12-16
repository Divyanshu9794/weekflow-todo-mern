import mongoose from 'mongoose';
import Task, { PRIORITIES, STATUSES } from '../models/Task.js';
import { groupTasksByWeek } from '../utils/weekUtils.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeTaskPayload(body) {
  const payload = {};

  if (body.title !== undefined) {
    payload.title = typeof body.title === 'string' ? body.title.trim() : body.title;
  }
  if (body.description !== undefined) {
    payload.description =
      typeof body.description === 'string' ? body.description.trim() : '';
  }
  if (body.dueDate !== undefined) {
    const parsed = new Date(body.dueDate);
    if (Number.isNaN(parsed.getTime())) {
      const err = new Error('Invalid date & time format');
      err.statusCode = 400;
      throw err;
    }
    payload.dueDate = parsed;
  }
  if (body.priority !== undefined) {
    if (body.priority === '' || body.priority === null) {
      payload.priority = null;
    } else if (PRIORITIES.includes(body.priority)) {
      payload.priority = body.priority;
    } else {
      const err = new Error('Priority must be Low, Medium, or High');
      err.statusCode = 400;
      throw err;
    }
  }
  if (body.status !== undefined) {
    if (STATUSES.includes(body.status)) {
      payload.status = body.status;
    } else {
      const err = new Error('Status must be in_progress or completed');
      err.statusCode = 400;
      throw err;
    }
  }

  return payload;
}

export async function getTasks(req, res, next) {
  try {
    const { q, search, status, priority } = req.query;
    const queryText = (q ?? search ?? '').trim();

    const filter = {};
    if (queryText) {
      const regex = new RegExp(escapeRegex(queryText), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }
    if (status && STATUSES.includes(status)) {
      filter.status = status;
    }
    if (priority && PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }

    const tasks = await Task.find(filter).sort({ dueDate: 1, createdAt: -1 }).lean();
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
}

export async function getWeeklyTasks(req, res, next) {
  try {
    const rawOffset = req.query.tzOffset;
    const tzOffset =
      rawOffset !== undefined && rawOffset !== '' && !Number.isNaN(Number(rawOffset))
        ? Number(rawOffset)
        : 0;

    const tasks = await Task.find().sort({ dueDate: 1, createdAt: -1 }).lean();
    const weeks = groupTasksByWeek(tasks, tzOffset);

    let totalOpen = 0;
    let totalCompleted = 0;
    for (const w of weeks) {
      totalOpen += w.openCount;
      totalCompleted += w.completedCount;
    }

    res.json({
      weeks,
      summary: {
        totalOpen,
        totalCompleted,
        totalTasks: totalOpen + totalCompleted,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getTaskById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID' });
    }
    const task = await Task.findById(req.params.id).lean();
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

export async function createTask(req, res, next) {
  try {
    const payload = normalizeTaskPayload(req.body);
    if (!payload.title) {
      return res.status(400).json({ message: 'Title is required' });
    }
    if (!payload.dueDate) {
      return res.status(400).json({ message: 'Date & time is required' });
    }

    const task = await Task.create(payload);
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID' });
    }

    const payload = normalizeTaskPayload(req.body);
    if (payload.title !== undefined && !payload.title) {
      return res.status(400).json({ message: 'Title cannot be empty' });
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: payload },
      { new: true, runValidators: true }
    ).lean();

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ task });
  } catch (err) {
    next(err);
  }
}

export async function updateTaskStatus(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID' });
    }

    const { status } = req.body;
    if (!STATUSES.includes(status)) {
      return res
        .status(400)
        .json({ message: 'Status must be in_progress or completed' });
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true, runValidators: true }
    ).lean();

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ task });
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID' });
    }

    const task = await Task.findByIdAndDelete(req.params.id).lean();
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task deleted', id: req.params.id });
  } catch (err) {
    next(err);
  }
}
