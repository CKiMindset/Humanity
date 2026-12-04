import type { EraInterface } from '@/interfaces/EraInterface';

export const MUSEUM_START = 2006;
export const MUSEUM_END = 2046;

// Les quatre salles. Les réussites viennent de GET /api/events, rangées ici par leur année.
export const eras: EraInterface[] = [
	{
		id: 'ere-connectee',
		room: '01',
		title: 'L\'ère connectée',
		shortTitle: 'Connectée',
		start: 2006,
		end: 2016,
		lede: 'Le savoir du monde tient dans une poche, le vivant devient lisible et l\'humanité se pose sur une comète.',
	},
	{
		id: 'ere-intelligence',
		room: '02',
		title: 'L\'ère de l\'intelligence',
		shortTitle: 'Intelligence',
		start: 2016,
		end: 2026,
		lede: 'Les sciences se mettent en réseau : on photographie l\'invisible, on soigne plus vite, on apprend aux machines.',
	},
	{
		id: 'ere-reparation',
		room: '03',
		title: 'L\'ère de la réparation',
		shortTitle: 'Réparation',
		start: 2026,
		end: 2036,
		lede: 'L\'innovation change de cap : stocker sans épuiser, protéger le vivant, faire durer les objets.',
	},
	{
		id: 'ere-vivre-ensemble',
		room: '04',
		title: 'L\'ère du vivre-ensemble',
		shortTitle: 'Vivre-ensemble',
		start: 2036,
		end: 2046,
		lede: 'Une énergie propre et abondante, des villes respirables et une courbe qui s\'inverse enfin.',
	},
];

// 2016, 2026 et 2036 appartiennent à la salle qui commence cette année-là.
export function eraOf(year: number): EraInterface | undefined {
	return eras.find((era, index) => year >= era.start && (index === eras.length - 1 ? year <= era.end : year < era.end));
}
