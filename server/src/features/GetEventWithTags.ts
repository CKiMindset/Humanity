import type { Request, Response } from 'express';
import { Pool } from 'pg';
import { GetEventsContract, EventResponse } from '../contrats/eventsResponse';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

type EventsRequest = Request<unknown>;
type EventsResponse = Response<GetEventsContract['response']>;

export async function GetEventWithTags(req: EventsRequest, res: EventsResponse): Promise<void> {
  const tagParam = req.query.tag;

  // 1. Vérification stricte : req.query.tag doit être une chaîne non vide
  if (typeof tagParam !== 'string' || tagParam.trim() === '') {
    res.status(400).json({
      error: {
        code: 'INVALID_TAG',
        message: "Le paramètre 'tag' doit être un texte valide.",
      },
    });
    return;
  }

  const finalTag = tagParam.trim();

  // 2. Vérification de l'existence du tag avec requête paramétrée ($1)
  try {
    const tagCheckQuery = `
      SELECT 1 FROM tags WHERE lower(label) = lower($1)
    `;
    const tagResult = await pool.query(tagCheckQuery, [finalTag]);
    if ((tagResult.rowCount ?? 0) <= 0) {
      res.status(400).json({
        error: {
          code: 'NOT_EXISTING_TAG',
          message: "Le paramètre 'tag' doit être un tag existant.",
        },
      });
      return;
    }
  } catch (err) {
    const pgError = err instanceof Error ? err.message : String(err);
    console.error('Erreur PostgreSQL dans GET /events (vérification tag) :', err);

    res.status(500).json({
      error: {
        code: 'DATABASE_ERROR',
        message: `Erreur lors de la récupération des tags : ${pgError}`,
      },
    });
    return; // IMPORTANT : arrêter l'exécution ici
  }

  // 3. Récupération des événements associés au tag
  try {
    const eventsQuery = `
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
      INNER JOIN success_tags st ON s.id = st.success_id
      INNER JOIN tags t ON st.tag_id = t.id
      WHERE lower(t.label) = lower($1)
      GROUP BY s.id, s.title, s.description, s.event_date, s.picture_path, s.source
      ORDER BY s.event_date ASC
    `;
    const result = await pool.query<EventResponse>(eventsQuery, [finalTag]);

    res.status(200).json(result.rows);
  } catch (err) {
    const pgError = err instanceof Error ? err.message : String(err);
    console.error('Erreur PostgreSQL dans GET /events :', err);

    res.status(500).json({
      error: {
        code: 'DATABASE_ERROR',
        message: `Erreur lors de la récupération des événements avec tags : ${pgError}`,
      },
    });
  }
}
