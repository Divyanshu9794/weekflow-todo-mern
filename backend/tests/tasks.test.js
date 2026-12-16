import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import Task from '../src/models/Task.js';

describe('Task API & Weekly Grouping', () => {
  beforeAll(async () => {
    process.env.MONGO_URI = '';
    await connectDB();
  }, 120000);

  afterAll(async () => {
    await disconnectDB();
  }, 30000);

  beforeEach(async () => {
    await Task.deleteMany({});
  });

  it('validates mandatory title and dueDate when creating a task', async () => {
    const missingTitle = await request(app)
      .post('/api/tasks')
      .send({ dueDate: '2026-12-14T10:00:00.000Z' });
    expect(missingTitle.status).toBe(400);

    const missingDate = await request(app)
      .post('/api/tasks')
      .send({ title: 'No date task' });
    expect(missingDate.status).toBe(400);
  });

  it('creates, updates, toggles status, searches, and deletes a task', async () => {
    const createRes = await request(app).post('/api/tasks').send({
      title: 'Write unit tests',
      description: 'Cover CRUD and search endpoints',
      dueDate: '2026-12-16T09:30:00.000Z',
      priority: 'High',
    });

    expect(createRes.status).toBe(201);
    const taskId = createRes.body.task._id;
    expect(createRes.body.task.status).toBe('in_progress');
    expect(createRes.body.task.priority).toBe('High');

    // Search by keyword in description
    const searchRes = await request(app).get('/api/tasks?q=endpoints');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.tasks).toHaveLength(1);
    expect(searchRes.body.tasks[0]._id).toBe(taskId);

    // Edit task
    const editRes = await request(app).put(`/api/tasks/${taskId}`).send({
      title: 'Write integration tests',
      priority: 'Medium',
    });
    expect(editRes.status).toBe(200);
    expect(editRes.body.task.title).toBe('Write integration tests');
    expect(editRes.body.task.priority).toBe('Medium');

    // Toggle status to completed
    const statusRes = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .send({ status: 'completed' });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.task.status).toBe('completed');

    // Delete task
    const deleteRes = await request(app).delete(`/api/tasks/${taskId}`);
    expect(deleteRes.status).toBe(200);

    const afterDelete = await request(app).get('/api/tasks');
    expect(afterDelete.body.tasks).toHaveLength(0);
  });

  it('groups tasks into Monday-to-Sunday weeks and tracks open vs completed counts', async () => {
    // 2026-12-14 is Monday, 2026-12-20 is Sunday, 2026-12-21 is next Monday
    await Task.insertMany([
      {
        title: 'Monday Morning Task',
        dueDate: new Date('2026-12-14T08:00:00.000Z'),
        status: 'in_progress',
      },
      {
        title: 'Sunday Night Task',
        dueDate: new Date('2026-12-20T22:00:00.000Z'),
        status: 'completed',
      },
      {
        title: 'Next Monday Task',
        dueDate: new Date('2026-12-21T09:00:00.000Z'),
        status: 'in_progress',
      },
    ]);

    const res = await request(app).get('/api/tasks/weeks?tzOffset=0');
    expect(res.status).toBe(200);
    expect(res.body.weeks).toHaveLength(2);

    const firstWeek = res.body.weeks[0];
    expect(firstWeek.weekKey).toBe('2026-12-14');
    expect(firstWeek.weekEndKey).toBe('2026-12-20');
    expect(firstWeek.openCount).toBe(1);
    expect(firstWeek.completedCount).toBe(1);
    expect(firstWeek.tasks).toHaveLength(2);

    const secondWeek = res.body.weeks[1];
    expect(secondWeek.weekKey).toBe('2026-12-21');
    expect(secondWeek.weekEndKey).toBe('2026-12-27');
    expect(secondWeek.openCount).toBe(1);
    expect(secondWeek.completedCount).toBe(0);

    expect(res.body.summary).toEqual({
      totalOpen: 2,
      totalCompleted: 1,
      totalTasks: 3,
    });
  });
});
