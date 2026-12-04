<script setup lang="ts">
import { computed } from 'vue';
import { eras, MUSEUM_END, MUSEUM_START } from '@/content/eras';
import MuseumCrossSection from '@/views/components/home/MuseumCrossSection.vue';
import UiButton from '@/views/components/ui/UiButton.vue';

const props = defineProps<{
	eventCount: number;
}>();

const years = { value: MUSEUM_END - MUSEUM_START, label: 'ans d\'histoire' };
const levels = { value: eras.length, label: 'ères, une par niveau' };
const stats = computed(() => [years, levels, { value: props.eventCount, label: 'réussites exposées' }]);
</script>

<template>
	<section id="top" class="hero">
		<div class="container hero__inner">
			<div class="hero__copy">
				<p class="kicker">Ouvert en {{ MUSEUM_END }} · Paris</p>
				<h1 class="hero__title display">Le musée des réussites de l'humanité</h1>
				<p class="lede hero__lede">
					Quarante ans d'avancées scientifiques, sociales et techniques réunies dans un bâtiment de quatre
					niveaux. Une visite pour se souvenir que le progrès est possible, et qu'il se construit ensemble.
				</p>
				<div class="hero__actions">
					<UiButton href="#salles" icon="ri-arrow-right-line">Commencer la visite</UiButton>
					<UiButton href="#frise" variant="ghost">Voir la frise</UiButton>
				</div>
				<dl class="hero__stats">
					<div v-for="stat in stats" :key="stat.label" class="stat">
						<dt class="stat__label mono">{{ stat.label }}</dt>
						<dd class="stat__value">{{ stat.value }}</dd>
					</div>
				</dl>
			</div>
			<MuseumCrossSection />
		</div>
	</section>
</template>

<style scoped>
.hero {
	padding: clamp(2.5rem, 6vw, 4.5rem) 0 clamp(3rem, 7vw, 5rem);
}

.hero__inner {
	display: grid;
	grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
	gap: clamp(2rem, 5vw, 4rem);
	align-items: center;
}

.hero__title {
	margin-top: 1.25rem;
	font-size: clamp(2.5rem, 6vw, 4.5rem);
}

.hero__lede {
	margin-top: 1.25rem;
}

.hero__actions {
	display: flex;
	flex-wrap: wrap;
	gap: 0.75rem;
	margin-top: 2rem;
}

.hero__stats {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	margin: 2.5rem 0 0;
	border-top: 1px solid var(--border-strong);
}

.stat {
	display: flex;
	flex-direction: column-reverse;
	padding: 1rem 1rem 0 0;
}

.stat + .stat {
	padding-left: 1rem;
	border-left: 1px dashed var(--border);
}

.stat__value {
	margin: 0;
	font-size: clamp(2rem, 4vw, 2.75rem);
	font-weight: 700;
	line-height: 1;
	letter-spacing: -0.03em;
}

.stat__label {
	margin-top: 0.4rem;
	font-size: 0.68rem;
	letter-spacing: 0.1em;
	text-transform: uppercase;
	color: var(--text-muted);
}

@media (max-width: 960px) {
	.hero__inner {
		grid-template-columns: minmax(0, 1fr);
	}
}
</style>
