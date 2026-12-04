import { createServer } from 'node:http';
import express from 'express';
import { config } from './core/config';
import { migrate } from './core/db/pool';
import { errorHandler, notFound } from './core/errorHandler';
import { rateLimit } from './core/rateLimit';
import cors from 'cors';

import { CorsOptions } from 'cors';
import { events } from './features/events';
import { GetTags } from './features/GetTags';
import { GetEventWithTags } from './features/GetEventWithTags';
import { DetectiveService } from './features/detectiveService';

const corsOptions: CorsOptions = {
  origin: true, // Autorise l'origine de la requête (ou mettez 'http://localhost:5173' par exemple)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true, // Utile si vous envoyez des cookies ou tokens
};
const app = express();

app.use(cors(corsOptions));
app.options('/{*splat}', cors(corsOptions)); app.set('trust proxy', 'loopback');
app.use(express.json({ limit: '1mb' }));
app.use('/api', rateLimit(600, 60_000));

app.use('/api/events', events);
app.use('/api/eventsWithTags', GetEventWithTags);
app.use('/api/tags', GetTags);
app.use('/api/interrogate', DetectiveService);

// 3. Gestion des erreurs toujours à la fin
app.use(notFound);
app.use(errorHandler);

const server = createServer(app);

await migrate();
server.listen(config.port, () => {
	console.log(`Humanity server listening on http://localhost:${config.port}`);
});
