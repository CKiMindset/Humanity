import type { EventInterface } from '@/interfaces/EventInterface';
import API from '@/utils/API';

export interface EventFilters {
	year?: number;
	tag?: string;
}

export default class EventService {
	public async getEvents(filters?: EventFilters): Promise<EventInterface[]> {
		return API.fetchData<EventInterface[]>('events', {
			year: filters?.year,
			tag: filters?.tag,
		});
	}

	public async getTags(): Promise<string[]> {
		return API.fetchData<string[]>('tags');
	}
}
