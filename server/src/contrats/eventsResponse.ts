export type ApiResponse<T> =
  | T 
  | { error: { code: string; message: string } };

export interface EventResponse {
    id: number;
    title: string;
    description: string | null;
    date: Date;
    picturePath: string;
    source: string | null;
    tags: string[];
}

// Contrat spécifique pour l'endpoint /events
export interface GetEventsContract {
  query: {
    year?: string; // Les query params arrivent toujours en string dans Express
  };
  response: ApiResponse<EventResponse[]>;
}