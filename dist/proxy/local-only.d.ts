import type { MiddlewareHandler } from 'hono';
/** The proxy can spend the user's API key, so it only listens on loopback. */
export declare const LOOPBACK_HOST = "127.0.0.1";
/**
 * Rejects requests that a website could make through the user's browser.
 *
 * Omitting CORS headers is not enough: browsers still send "simple" POSTs
 * cross-origin, they only hide the response. The Host check blocks DNS
 * rebinding, where a remote site's own hostname resolves to 127.0.0.1.
 * Non-browser clients such as Claude Code send no Origin header.
 */
export declare const localOnly: MiddlewareHandler;
//# sourceMappingURL=local-only.d.ts.map