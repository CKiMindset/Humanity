import type { EventInterface } from '@/interfaces/EventInterface';
import API from '@/utils/API';

interface TagRow {
	name: string;
}

export default class EventService {
	public async getEvents(year?: number): Promise<EventInterface[]> {
		return API.fetchData<EventInterface[]>('api/events', { year });
	}

	public async getEventsWithTag(tag: string): Promise<EventInterface[]> {
		return API.fetchData<EventInterface[]>('api/eventsWithTags', { tag });
	}

	public async getTags(): Promise<string[]> {
		const rows = await API.fetchData<TagRow[]>('api/tags');

		return rows.map((row) => row.name);
	}
}
