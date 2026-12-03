import { EventInterface } from "@/interfaces/EventInterface";
import API from "@/utils/API";

export default class EventService {
	constructor() {}

	public async getEvents(date?: Date): Promise<EventInterface[]> {
		return API.fetchData<EventInterface[]>(`events`, { date: date?.toISOString() });
	}
}
