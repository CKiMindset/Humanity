import type { Request, Response } from 'express';
import { Pool } from 'pg';
import { GetEventsContract, GetTagsContract, EventResponse } from '../contrats/eventsResponse';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

type EventsRequest = Request<unknown, unknown, unknown, GetEventsContract['query']>;
type EventsResponse = Response<GetEventsContract['response']>;
type TagsResponse = Response<GetTagsContract['response']>;

export async function tags(_req: Request, res: TagsResponse): Promise<void> {
  try {
    const result = await pool.query<{ label: string }>(`
      SELECT label
      FROM tags
      ORDER BY label ASC
    `);

    res.status(200).json(result.rows.map((row) => row.label));
  } catch (err) {
    const pgError = err instanceof Error ? err.message : String(err);
    console.error('Erreur PostgreSQL dans GET /tags :', err);

    res.status(500).json({
      error: {
        code: 'DATABASE_ERROR',
        message: `Erreur lors de la récupération des tags : ${pgError}`,
      },
    });
  }
}

export async function events(req: EventsRequest, res: EventsResponse): Promise<void> {
  const yearParam = req.query.year;
  const tagParam = req.query.tag;
  const year = yearParam !== undefined ? Number(yearParam) : null;
  const tag = tagParam !== undefined && tagParam.trim() !== '' ? tagParam.trim() : null;

  if (year !== null && (Number.isNaN(year) || !/^\d{4}$/.test(yearParam!))) {
    res.status(400).json({
      error: {
        code: 'INVALID_YEAR',
        message: "Le paramètre 'year' doit être une année valide (ex: 2038).",
      },
    });
    return;
  }

  try {
    // Requête avec jointure sur success_tags et tags + alias exacts pour EventResponse
    const baseSelect = `
      SELECT 
        s.id,
        s.title,
        s.description,
        s.event_date AS "date",
        s.picture_path AS "picturePath",
        s.source,
        COALESCE(
          array_agg(t.label ORDER BY t.label) FILTER (WHERE t.label IS NOT NULL),
          '{}'::text[]
        ) AS "tags"
      FROM success s
      LEFT JOIN success_tags st ON s.id = st.success_id
      LEFT JOIN tags t ON st.tag_id = t.id
    `;

    const conditions: string[] = [];
    const values: Array<number | string> = [];

    if (year !== null) {
      values.push(year);
      conditions.push(`EXTRACT(YEAR FROM s.event_date AT TIME ZONE 'UTC') = $${values.length}`);
    }

    if (tag !== null) {
      values.push(tag);
      conditions.push(`EXISTS (
        SELECT 1
        FROM success_tags st_filter
        JOIN tags t_filter ON t_filter.id = st_filter.tag_id
        WHERE st_filter.success_id = s.id AND t_filter.label = $${values.length}
      )`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query<EventResponse>({
      text: `
        ${baseSelect}
        ${where}
        GROUP BY s.id
        ORDER BY s.event_date ASC
      `,
      values,
    });

    res.status(200).json(
      result.rows,
    );
  } catch (err) {
    const pgError = err instanceof Error ? err.message : String(err);
    console.error('Erreur PostgreSQL dans GET /events :', err);

    res.status(500).json({
      error: {
        code: 'DATABASE_ERROR',
        message: `Erreur lors de la récupération des événements : ${pgError}`,
      },
    });
  }
}
