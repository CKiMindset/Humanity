<script setup lang="ts">
import { eras } from '@/content/eras';

const floors = eras
	.map((era, index) => ({ era, level: index + 1 }))
	.reverse();
</script>

<template>
	<figure class="building">
		<svg class="building__roof" viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true">
			<polyline points="0,70 200,4 400,70" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke" />
			<line x1="200" y1="4" x2="200" y2="70" stroke="currentColor" stroke-dasharray="3 4" vector-effect="non-scaling-stroke" />
		</svg>
		<ol class="building__floors" aria-label="Niveaux du musée">
			<li v-for="floor in floors" :key="floor.era.id">
				<a :href="`#${floor.era.id}`" class="floor">
					<span class="floor__level mono">N{{ floor.level }}</span>
					<span class="floor__body">
						<span class="floor__years mono">{{ floor.era.start }} — {{ floor.era.end }}</span>
						<span class="floor__title">{{ floor.era.shortTitle }}</span>
					</span>
					<span class="floor__room mono">Salle {{ floor.era.room }}</span>
					<i class="ri-arrow-right-up-line floor__arrow" aria-hidden="true" />
				</a>
			</li>
		</ol>
		<div class="building__ground" aria-hidden="true" />
		<figcaption class="building__caption mono">Coupe du bâtiment · {{ floors.length }} niveaux · un niveau par décennie</figcaption>
	</figure>
</template>

<style scoped>
.building {
	padding: 1.5rem 1.5rem 1rem;
	border: 1px solid var(--border-strong);
	background-color: var(--bg);
	background-image:
		linear-gradient(var(--grid) 1px, transparent 1px),
		linear-gradient(90deg, var(--grid) 1px, transparent 1px);
	background-size: 24px 24px;
}

.building__roof {
	width: 100%;
	height: 70px;
}

.building__floors {
	border-right: 1.5px solid var(--text);
	border-left: 1.5px solid var(--text);
}

.floor {
	display: grid;
	grid-template-columns: auto 1fr auto auto;
	gap: 1rem;
	align-items: center;
	padding: 1rem;
	border-top: 1px dashed var(--text);
	background-color: rgba(255, 255, 255, 0.85);
	transition: background-color 0.15s ease, color 0.15s ease;
}

.floor:hover {
	background-color: var(--text);
	color: var(--on-accent);
}

.floor__level {
	display: inline-grid;
	place-items: center;
	width: 36px;
	height: 36px;
	border: 1px solid currentColor;
	font-size: 0.75rem;
	font-weight: 700;
}

.floor__body {
	display: flex;
	flex-direction: column;
}

.floor__years,
.floor__room {
	font-size: 0.68rem;
	letter-spacing: 0.1em;
	text-transform: uppercase;
	opacity: 0.7;
}

.floor__title {
	font-weight: 700;
	text-transform: uppercase;
	letter-spacing: -0.01em;
}

.building__ground {
	height: 14px;
	border: 1.5px solid var(--text);
	background-image: repeating-linear-gradient(-45deg, var(--text) 0 1px, transparent 1px 7px);
}

.building__caption {
	margin-top: 0.9rem;
	font-size: 0.65rem;
	letter-spacing: 0.1em;
	text-align: center;
	text-transform: uppercase;
	color: var(--text-muted);
}

@media (max-width: 520px) {
	.floor__room {
		display: none;
	}

	.floor {
		grid-template-columns: auto 1fr auto;
	}
}
</style>
