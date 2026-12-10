import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Readable } from 'node:stream';
import { extname, resolve, sep } from 'node:path';
import worker, { Room } from './rooms.js';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function localRooms() {
  const states = new Map();
  return {
    getByName(code) {
      if (!states.has(code)) {
        let queue = Promise.resolve();
        let state;
        const ctx = {
          blockConcurrencyWhile(action) {
            const result = queue.then(action);
            queue = result.catch(() => {});
            return result;
          },
          storage: {
            get: async () => state && structuredClone(state),
            put: async (_, content) => { state = structuredClone(content); },
            setAlarm: async (time) => {
              setTimeout(() => states.delete(code), time - Date.now()).unref();
            },
          },
        };
        states.set(code, { ctx, room: new Room(ctx) });
      }
      const { ctx, room } = states.get(code);
      return {
        async fetch(input, init) {
          try { return await room.fetch(input instanceof Request ? input : new Request(input, init)); }
          finally {
            if (!await ctx.storage.get() && states.get(code)?.room === room) states.delete(code);
          }
        },
      };
    },
  };
}

async function fetchAsset(request) {
  const name = decodeURIComponent(new URL(request.url).pathname).slice(1);
  const file = resolve(publicDir, name);
  const type = types[extname(file)];
  if (!file.startsWith(resolve(publicDir) + sep) || !type) return new Response('Not found', { status: 404 });
  try {
    return new Response(await readFile(file), { headers: { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}

export function appServer() {
  const env = { ROOMS: localRooms(), ASSETS: { fetch: fetchAsset } };
  return createServer(async (incoming, outgoing) => {
    try {
      const hasBody = incoming.method !== 'GET' && incoming.method !== 'HEAD';
      const request = new Request(new URL(incoming.url, 'http://localhost'), {
        method: incoming.method,
        headers: incoming.headers,
        body: hasBody ? Readable.toWeb(incoming) : undefined,
        duplex: hasBody ? 'half' : undefined,
      });
      const response = await worker.fetch(request, env);
      outgoing.writeHead(response.status, Object.fromEntries(response.headers));
      if (response.body && incoming.method !== 'HEAD') Readable.fromWeb(response.body).pipe(outgoing);
      else outgoing.end();
    } catch (error) {
      console.error(error);
      outgoing.writeHead(500).end('Internal server error');
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const host = process.env.KW_HOST || '127.0.0.1';
  const port = Number(process.env.KW_PORT || 8791);
  appServer().listen(port, host, () => console.log('Knowledge Wars: http://' + host + ':' + port));
}
