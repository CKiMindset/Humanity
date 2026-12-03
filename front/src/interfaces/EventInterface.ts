export interface EventInterface {
	id: number;
	title: string;
	description: string | null;
	date: Date;
	picturePath: string;
	source: string | null;
	tags: string[];
}
