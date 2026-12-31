import type { MiddlewareHandler } from 'hono';

/** The proxy can spend the user's API key, so it only listens on loopback. */
export const LOOPBACK_HOST = '127.0.0.1';

const LOOPBACK_NAMES = new Set(['localhost', '127.0.0.1', '[::1]']);

function parseHost(host: string | undefined): URL | null {
  if (!host) return null;
  try {
    return new URL(`http://${host}`);
  } catch {
    return null;
  }
}

/**
 * Rejects requests that a website could make through the user's browser.
 *
 * Omitting CORS headers is not enough: browsers still send "simple" POSTs
 * cross-origin, they only hide the response. The Host check blocks DNS
 * rebinding, where a remote site's own hostname resolves to 127.0.0.1.
 * Non-browser clients such as Claude Code send no Origin header.
 */
export const localOnly: MiddlewareHandler = async (c, next) => {
  const host = parseHost(c.req.header('host'));
  if (!host || !LOOPBACK_NAMES.has(host.hostname)) {
    return c.json({ error: 'Forbidden: proxy only accepts local requests' }, 403);
  }

  const origin = c.req.header('origin');
  if (origin !== undefined && origin !== host.origin) {
    return c.json({ error: 'Forbidden: cross-origin requests are not allowed' }, 403);
  }

  await next();
};
