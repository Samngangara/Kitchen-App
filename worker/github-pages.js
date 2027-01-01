import app from '../dist/server/index.js';

const origin = 'https://samngangara.github.io';

export default {
  async fetch(request, env) {
    const allowed =
      request.headers.get('Origin') === origin &&
      new URL(request.url).pathname.startsWith('/api/');

    const cors = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Vary': 'Origin'
    };

    if (allowed && request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    const response = await app.fetch(request, env);

    if (!allowed) return response;

    const headers = new Headers(response.headers);
    for (const [key, value] of Object.entries(cors)) {
      headers.set(key, value);
    }

    return new Response(response.body, {
      status: response.status,
      headers
    });
  }
};
