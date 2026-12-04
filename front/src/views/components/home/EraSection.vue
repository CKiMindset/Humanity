<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import type { EraInterface } from '@/interfaces/EraInterface';
import type { EventInterface } from '@/interfaces/EventInterface';
import EraRuler from '@/views/components/home/EraRuler.vue';
import SectionHeading from '@/views/components/ui/SectionHeading.vue';
import EventCard from '@/views/components/Event.vue';

const props = defineProps<{
	era: EraInterface;
	level: number;
	events: EventInterface[];
}>();

const track = ref<HTMLElement | null>(null);
const canGoBack = ref(false);
const canGoForward = ref(false);
const years = computed(() => props.events.map((event) => new Date(event.date).getFullYear()));

watch(() => props.events, async () => {
	await nextTick();
	updateEnds();
});

function updateEnds(): void {
	const el = track.value;
	if (!el) {
		canGoBack.value = false;
		canGoForward.value = false;

		return;
	}
	canGoBack.value = el.scrollLeft > 4;
	canGoForward.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
}

function slide(direction: number): void {
	const el = track.value;
	const card = el?.querySelector('li');
	if (!el || !card) {
		return;
	}
	el.scrollBy({ left: direction * (card.getBoundingClientRect().width + 20), behavior: 'smooth' });
}
</script>

<template>
	<section :id="era.id" class="section era">
		<div class="container">
			<div class="era__head">
				<SectionHeading :kicker="`Salle ${era.room} · Niveau ${level}`" :title="era.title" :lede="era.lede" />
				<div class="era__years">
					<p class="era__range" :aria-label="`De ${era.start} à ${era.end}`">{{ era.start }}–{{ String(era.end).slice(2) }}</p>
					<p class="era__meta mono">{{ era.end - era.start }} ans · {{ events.length }} réussites</p>
				</div>
			</div>
			<EraRuler :era="era" :years="years" />
			<p v-if="events.length === 0" class="era__empty">Aucune réussite reçue pour cette salle.</p>
			<div v-else class="slider">
				<div class="slider__nav">
					<button type="button" class="slider__arrow" :disabled="!canGoBack" aria-label="Réussite précédente" @click="slide(-1)">
						<i class="ri-arrow-left-line" aria-hidden="true" />
					</button>
					<button type="button" class="slider__arrow" :disabled="!canGoForward" aria-label="Réussite suivante" @click="slide(1)">
						<i class="ri-arrow-right-line" aria-hidden="true" />
					</button>
				</div>
				<ul ref="track" class="slider__track" @scroll="updateEnds">
					<li
						v-for="event in events"
						:key="event.id"
						:data-year="new Date(event.date).getFullYear()"
					>
						<EventCard :event="event" />
					</li>
				</ul>
			</div>
		</div>
	</section>
</template>

<style scoped>
.era__head {
	display: flex;
	flex-wrap: wrap;
	align-items: flex-end;
	justify-content: space-between;
	gap: 1.5rem 3rem;
}

.era__years {
	display: flex;
	flex-direction: column;
	align-items: flex-end;
}

.era__range {
	font-size: clamp(3.25rem, 9vw, 6.5rem);
	font-weight: 700;
	line-height: 0.9;
	letter-spacing: -0.04em;
	color: transparent;
	-webkit-text-stroke: 1.5px var(--text);
}

.era__meta {
	margin-top: 0.75rem;
	padding: 0.3rem 0.6rem;
	background-color: var(--text);
	color: var(--on-accent);
	font-size: 0.65rem;
	letter-spacing: 0.12em;
	text-transform: uppercase;
}

.era__empty {
	margin-top: 1.5rem;
	color: var(--text-muted);
}

.slider {
	margin-top: 1.5rem;
}

.slider__nav {
	display: flex;
	justify-content: flex-end;
	gap: 0.4rem;
	margin-bottom: 0.85rem;
}

.slider__arrow {
	display: inline-grid;
	place-items: center;
	width: 36px;
	height: 36px;
	border: 1px solid var(--border-strong);
	background: transparent;
	color: var(--text);
	font-size: 1.1rem;
	cursor: pointer;
}

.slider__arrow:disabled {
	opacity: 0.35;
	cursor: default;
}

.slider__track {
	display: flex;
	align-items: flex-start;
	gap: 1.25rem;
	margin: 0;
	padding-top: 2.25rem;
	padding-bottom: 0.4rem;
	overflow-x: auto;
	scroll-snap-type: x mandatory;
	scrollbar-width: none;
}

.slider__track::-webkit-scrollbar {
	display: none;
}

.slider__track > li {
	flex: 0 0 calc((100% - 2.5rem) / 3);
	scroll-snap-align: start;
}

@media (max-width: 900px) {
	.slider__track > li {
		flex-basis: calc((100% - 1.25rem) / 2);
	}
}

@media (max-width: 600px) {
	.era__years {
		align-items: flex-start;
	}

	.slider__track > li {
		flex-basis: 85%;
	}
}
</style>
