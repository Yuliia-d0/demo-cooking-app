import createClient, { type Client } from 'openapi-fetch';
import type { paths } from './generated/schema';

export type CookbookClient = Client<paths>;

/**
 * Create a typed client for the CookBook API. Pass a `token` (the short-lived
 * JWT minted by the web app) to authenticate requests.
 */
export function createCookbookClient(opts: { baseUrl: string; token?: string }): CookbookClient {
  const client = createClient<paths>({ baseUrl: opts.baseUrl });
  if (opts.token) {
    const token = opts.token;
    client.use({
      onRequest({ request }) {
        request.headers.set('Authorization', `Bearer ${token}`);
        return request;
      },
    });
  }
  return client;
}

export type { paths, components } from './generated/schema';
