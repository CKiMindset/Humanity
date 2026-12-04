import type { Request, Response } from 'express';
import { Pool } from 'pg';
import { GetEventsContract, EventResponse } from '../contrats/eventsResponse';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function GetTags(req: Request, res: Response): Promise<void> {

  try {
    const baseSelect = `SELECT label as name FROM tags;`;
    const result = await pool.query<EventResponse>(baseSelect);
    res.status(200).json(
      result.rows,
    );
  } catch (err) {
    const pgError = err instanceof Error ? err.message : String(err);
    console.error('Erreur PostgreSQL dans GET /GetTags :', err);

    res.status(500).json({
      error: {
        code: 'DATABASE_ERROR',
        message: `Erreur lors de la récupération des événements : ${pgError}`,
      },
    });
  }
}
