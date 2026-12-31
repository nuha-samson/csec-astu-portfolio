import { serve } from '@hono/node-server';
import { createApp } from './app';
import { env, online } from './env';
import { fileStore } from './store/files';
import { sheetStore } from './store/sheets';

const store = env.google ? sheetStore(env.google, env.github) : fileStore();
// On a laptop the server only listens to that laptop.
serve({ fetch: createApp(store, { online, temporary: online && !env.google }).fetch, port: env.port, hostname: online ? '0.0.0.0' : '127.0.0.1' }, () => console.log(`Server ready on port ${env.port}, using ${env.google ? 'Google Sheets' : 'files on this computer'}. The admin is ${online ? 'closed' : 'open here'}.`));
