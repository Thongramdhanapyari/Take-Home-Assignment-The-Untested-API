const request = require('supertest');
const app = require('../src/app');

describe('Tasks API', () => {
  test('GET /tasks return 200 and an array', async () => {
    const res = await request(app).get('/tasks');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('POST /tasks create a new task', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({
        title: 'Write tests',
        priority: 'high',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe('Write tests');
    expect(res.body.priority).toBe('high');
    expect(res.body).toHaveProperty('id');
  });

  test('POST /tasks fail if title is missing', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({
        priority: 'high',
      });

    expect(res.statusCode).toBe(400);
  });

  test('GET /tasks/stats return stats object', async () => {
    const res = await request(app).get('/tasks/stats');

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('todo');
    expect(res.body).toHaveProperty('in_progress');
    expect(res.body).toHaveProperty('done');
    expect(res.body).toHaveProperty('overdue');
  });

  test('PATCH /tasks/:id/complete should mark task complete', async () => {
    const createRes = await request(app)
      .post('/tasks')
      .send({
        title: 'Complete me',
        priority: 'medium',
      });

    const taskId = createRes.body.id;

    const res = await request(app).patch(`/tasks/${taskId}/complete`);

    expect(res.statusCode).toBe(200);
    expect(res.body.completedAt).not.toBeNull();
  });

  test('PATCH /tasks/:id/complete return 404 for invalid id', async () => {
    const res = await request(app).patch('/tasks/invalid-id/complete');
    expect(res.statusCode).toBe(404);
  });

  test('PUT /tasks/:id update a task', async () => {
    const createRes = await request(app)
      .post('/tasks')
      .send({
        title: 'Old title',
        priority: 'low',
      });

    const taskId = createRes.body.id;

    const res = await request(app)
      .put(`/tasks/${taskId}`)
      .send({
        title: 'Updated title',
        description: 'Updated description',
        status: 'in_progress',
        priority: 'high',
        dueDate: null,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe('Updated title');
    expect(res.body.description).toBe('Updated description');
    expect(res.body.priority).toBe('high');
  });

  test('PUT /tasks/:id return 404 for missing task', async () => {
    const res = await request(app)
      .put('/tasks/invalid-id')
      .send({
        title: 'Updated title',
        description: 'Updated description',
        status: 'in_progress',
        priority: 'high',
        dueDate: null,
      });

    expect(res.statusCode).toBe(404);
  });

  test('DELETE /tasks/:id delete a task', async () => {
    const createRes = await request(app)
      .post('/tasks')
      .send({
        title: 'Delete me',
        priority: 'medium',
      });

    const taskId = createRes.body.id;

    const res = await request(app).delete(`/tasks/${taskId}`);

    expect(res.statusCode).toBe(204);
  });

  test('DELETE /tasks/:id return 404 for invalid id', async () => {
    const res = await request(app).delete('/tasks/invalid-id');
    expect(res.statusCode).toBe(404);
  });

  test('POST /tasks fail for invalid priority', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({
        title: 'Invalid priority',
        priority: 'super-high',
      });

    expect(res.statusCode).toBe(400);
  });

  test('POST /tasks fail for empty title', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({
        title: '',
        priority: 'low',
      });

    expect(res.statusCode).toBe(400);
  });

  test('PATCH complete twice should behave correctly', async () => {
    const createRes = await request(app)
      .post('/tasks')
      .send({
        title: 'Double complete',
        priority: 'medium',
      });

    const id = createRes.body.id;

    await request(app).patch(`/tasks/${id}/complete`);
    const res = await request(app).patch(`/tasks/${id}/complete`);

    expect(res.statusCode).toBe(400);
  });
});

test('PATCH /tasks/:id/assign should assign task', async () => {
  const createRes = await request(app)
    .post('/tasks')
    .send({
      title: 'Assign me',
      priority: 'low',
    });

  const id = createRes.body.id;

  const res = await request(app)
    .patch(`/tasks/${id}/assign`)
    .send({ assignee: 'Dhana' });

  expect(res.statusCode).toBe(200);
  expect(res.body.assignee).toBe('Dhana');
});

test('PATCH /tasks/:id/assign return 404 for invalid id', async () => {
  const res = await request(app)
    .patch('/tasks/invalid-id/assign')
    .send({ assignee: 'Dhanapyari' });

  expect(res.statusCode).toBe(404);
});

test('PATCH /tasks/:id/assign fail for empty assignee', async () => {
  const createRes = await request(app)
    .post('/tasks')
    .send({
      title: 'Assign fail',
      priority: 'low',
    });

  const id = createRes.body.id;

  const res = await request(app)
    .patch(`/tasks/${id}/assign`)
    .send({ assignee: '' });

  expect(res.statusCode).toBe(400);
});