import { createRouter, createWebHistory } from 'vue-router';

export const router = createRouter({
	history: createWebHistory(),

	scrollBehavior: (_to, _from, saved) => saved ?? { top: 0 },
	routes: [
		{
			path: '/',
			component: () => import('@/views/pages/HomeView.vue'),
		},
	],
});
