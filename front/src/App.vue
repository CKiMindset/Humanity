<script setup lang="ts">
import { RouterView } from 'vue-router';
import SiteFooter from '@/views/components/layout/SiteFooter.vue';
import SiteHeader from '@/views/components/layout/SiteHeader.vue';
import { PenguinArcade } from '@/views/components/penguin-arcade';
import DetectiveChat from '@/views/components/DetectiveChat.vue';

const gameTargets = `
	main :is(
		h1, h2, h3, h4,
		p, img, svg, a, button,
		figcaption,
		.card,
		.floor,
		.stat,
		.feature,
		.overview__marker,
		.overview__era
	):not(
		.card *,
		.floor *,
		.stat *,
		.feature *,
		.overview__marker *,
		.overview__era *
	)
`;
</script>

<template>
	<SiteHeader />

	<main>
		<RouterView />
	</main>

	<SiteFooter />

	<DetectiveChat />

	<PenguinArcade
		target="#app"
		:target-selector="gameTargets"
		initial-mode="adventure"
	/>
</template>
