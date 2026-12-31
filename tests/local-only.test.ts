import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { localOnly } from '../src/proxy/local-only.js';

const app = new Hono();
app.use('*', localOnly);
app.post('/v1/messages', (c) => c.text('reached'));

const post = (headers: Record<string, string>) =>
  app.request('/v1/messages', { method: 'POST', headers, body: '{}' });

describe('localOnly', () => {
  it.each(['localhost:4141', '127.0.0.1:4141', '[::1]:4141'])(
    'allows non-browser clients via %s',
    async (host) => {
      expect((await post({ host })).status).toBe(200);
    },
  );

  it('allows the same-origin dashboard', async () => {
    const res = await post({ host: 'localhost:4141', origin: 'http://localhost:4141' });
    expect(res.status).toBe(200);
  });

  it.each(['https://evil.example', 'null', 'http://localhost:3000'])(
    'rejects origin %s, even for simple requests without a preflight',
    async (origin) => {
      const res = await post({ host: 'localhost:4141', origin, 'content-type': 'text/plain' });
      expect(res.status).toBe(403);
      expect(res.headers.get('access-control-allow-origin')).toBeNull();
    },
  );

  it.each(['evil.example:4141', 'localhost.evil.example', '192.168.1.5:4141'])(
    'rejects host %s',
    async (host) => {
      expect((await post({ host })).status).toBe(403);
    },
  );

  it('rejects a missing host', async () => {
    expect((await post({})).status).toBe(403);
  });
});
