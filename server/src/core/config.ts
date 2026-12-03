import path from 'node:path';

try {
	process.loadEnvFile(path.resolve(import.meta.dirname, '../../.env'));
} catch {
	// No .env file: rely on the process environment.
}

const required = (name: string): string => {
	const value = process.env[name];
	if (!value) {
		throw new Error(`Missing environment variable ${name}`);
	}

	return value;
};

export const config = {
	port: Number(process.env.PORT ?? 3000),
	databaseUrl:
		process.env.DATABASE_URL ||
		`postgres://${encodeURIComponent(required('POSTGRES_USER'))}:${encodeURIComponent(required('POSTGRES_PASSWORD'))}` +
			`@${process.env.POSTGRES_HOST ?? 'localhost'}:${process.env.POSTGRES_PORT ?? 5432}/${encodeURIComponent(required('POSTGRES_DB'))}`,
	frontUrl: process.env.FRONT_URL ?? 'http://localhost:5173',
	serverUrl: process.env.SERVER_URL ?? 'http://localhost:5173'
};
