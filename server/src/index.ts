import { createServer } from 'node:http';
import express from 'express';
import {Request, Response} from 'express';
import { config } from './core/config';
import { migrate } from './core/db/pool';
import { errorHandler, notFound } from './core/errorHandler';
import { rateLimit } from './core/rateLimit';
import cors, { CorsOptions } from 'cors';

const app = express();
app.use(cors());

app.set('trust proxy', 'loopback');
app.use(express.json({ limit: '1mb' }));
app.use('/api', rateLimit(600, 60_000));

app.use('/api', notFound);
app.get('/events', (req: Request, res: Response) => {
  res.json(
	[
		{
			"id": 1,
			"title": "Le premier quartier à énergie partagée",
			"description": "Dans cette projection fictive, les habitants mutualisent l’énergie produite sur leurs toits.",
			"date": "2038-05-12T00:00:00.000Z",
			"picturePath": "/images/quartier-energie.webp",
			"source": null,
			"tags": ["Énergie", "Habitat"]
		},
		{
			"id": 1,
			"title": "Le premier quartier à énergie partagée",
			"description": "Dans cette projection fictive, les habitants mutualisent l’énergie produite sur leurs toits.",
			"date": "2038-05-12T00:00:00.000Z",
			"picturePath": "/images/quartier-energie.webp",
			"source": null,
			"tags": ["Énergie", "Habitat"]
		}
	]
  );
});

app.use(notFound);
app.use(errorHandler);

const server = createServer(app);

await migrate();
server.listen(config.port, () => {
	console.log(`Humanity server listening on http://localhost:${config.port}`);
});

