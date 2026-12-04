import { createServer } from 'node:http';
import express from 'express';
import {Request, Response} from 'express';
import { config } from './core/config';
import { migrate } from './core/db/pool';
import { errorHandler, notFound } from './core/errorHandler';
import { rateLimit } from './core/rateLimit';
import cors, { CorsOptions } from 'cors';

import { events, tags } from './features/events';

const app = express();
app.use(cors());

app.set('trust proxy', 'loopback');
app.use(express.json({ limit: '1mb' }));
app.use('/api', rateLimit(600, 60_000));


app.use('/api', notFound);
app.get ('/tags', tags);
app.get ('/events', events);

app.use(notFound);
app.use(errorHandler);

const server = createServer(app);

await migrate();
server.listen(config.port, () => {
	console.log(`Humanity server listening on http://localhost:${config.port}`);
});

