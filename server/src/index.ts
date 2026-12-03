import { createServer } from 'node:http';
import express from 'express';
import { config } from './core/config';
import { migrate } from './core/db/pool';
import { errorHandler, notFound } from './core/errorHandler';
import { rateLimit } from './core/rateLimit';

const app = express();

app.set('trust proxy', 'loopback');
app.use(express.json({ limit: '1mb' }));
app.use('/api', rateLimit(600, 60_000));

app.use('/api', notFound);

app.use(notFound);
app.use(errorHandler);

const server = createServer(app);

await migrate();
server.listen(config.port, () => {
	console.log(`Humanity server listening on http://localhost:${config.port}`);
});
