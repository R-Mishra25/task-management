import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';

test('GET / returns API info', async () => {
  const server = app.listen(0);

  try {
    await new Promise((resolve) => server.once('listening', resolve));

    const address = server.address();
    const response = await fetch(`http://127.0.0.1:${address.port}/`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.message, 'TaskForge API is running');
  } finally {
    server.close();
  }
});

test('OPTIONS preflight allows the Vercel frontend origin', async () => {
  const server = app.listen(0);

  try {
    await new Promise((resolve) => server.once('listening', resolve));

    const address = server.address();
    const response = await fetch(`http://127.0.0.1:${address.port}/api/auth/register`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://task-management-theta-neon.vercel.app',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'content-type',
      },
    });

    assert.equal(response.status, 204);
    assert.equal(response.headers.get('access-control-allow-origin'), 'https://task-management-theta-neon.vercel.app');
  } finally {
    server.close();
  }
});
