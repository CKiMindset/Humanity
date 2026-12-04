<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue';
import type { EventInterface } from '@/interfaces/EventInterface';
import EventService from '@/services/EventService';
import EventCard from '@/views/components/Event.vue';
import SectionHeading from '@/views/components/ui/SectionHeading.vue';

const service = new EventService();
const events = ref<EventInterface[]>([]);
const tags = ref<string[]>([]);
const selectedTag = ref<string | null>(null);
const isLoading = ref(true);
const isFiltering = ref(false);
const error = ref<string | null>(null);
const track = ref<HTMLElement | null>(null);
const canGoBack = ref(false);
const canGoForward = ref(false);

onMounted(async () => {
	try {
		const [eventList, tagList] = await Promise.all([service.getEvents(), service.getTags().catch(() => [] as string[])]);
		events.value = eventList;
		tags.value = tagList.length > 0 ? tagList : tagsOf(eventList);
	} catch (fetchError) {
		console.error('Error fetching events:', fetchError);
		error.value = 'Les visites guidées sont indisponibles pour le moment.';
	} finally {
		isLoading.value = false;
		await nextTick();
		updateEnds();
	}
});

async function selectTag(tag: string | null): Promise<void> {
	selectedTag.value = tag;
	isFiltering.value = true;
	error.value = null;
	try {
		events.value = tag ? await service.getEventsWithTag(tag) : await service.getEvents();
		await nextTick();
		if (track.value) {
			track.value.scrollLeft = 0;
		}
		updateEnds();
	} catch (fetchError) {
		console.error('Error fetching events:', fetchError);
		error.value = 'Impossible de charger les réussites de ce thème.';
	} finally {
		isFiltering.value = false;
	}
}

function tagsOf(eventList: EventInterface[]): string[] {
	return [...new Set(eventList.flatMap((event) => event.tags))].sort((a, b) => a.localeCompare(b, 'fr'));
}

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
	const gap = 20;
	el.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: 'smooth' });
}
</script>

<template>
	<section id="visite-guidee" class="section">
		<div class="container">
			<SectionHeading
				kicker="Filtrer par thème"
				title="Visite guidée"
				lede="Chaque tag est un parcours. Choisis un thème pour ne garder que les réussites qui le portent."
			/>
			<p v-if="isLoading" class="state">Chargement des réussites…</p>
			<p v-else-if="error && tags.length === 0" class="state">{{ error }}</p>
			<template v-else>
				<div class="tags" role="group" aria-label="Thèmes de la visite">
					<button
						type="button"
						class="tag"
						:class="{ 'is-active': selectedTag === null }"
						:aria-pressed="selectedTag === null"
						@click="selectTag(null)"
					>
						Toutes
					</button>
					<button
						v-for="tag in tags"
						:key="tag"
						type="button"
						class="tag"
						:class="{ 'is-active': selectedTag === tag }"
						:aria-pressed="selectedTag === tag"
						@click="selectTag(tag)"
					>
						{{ tag }}
					</button>
				</div>
				<p v-if="error" class="state">{{ error }}</p>
				<p v-else-if="events.length === 0" class="state">Aucune réussite pour ce thème.</p>
				<div v-else class="slider">
					<div class="slider__bar">
						<p class="slider__count mono">{{ events.length }} réussites</p>
						<div class="slider__nav">
							<button type="button" class="slider__arrow" :disabled="!canGoBack" aria-label="Réussite précédente" @click="slide(-1)">
								<i class="ri-arrow-left-line" aria-hidden="true" />
							</button>
							<button type="button" class="slider__arrow" :disabled="!canGoForward" aria-label="Réussite suivante" @click="slide(1)">
								<i class="ri-arrow-right-line" aria-hidden="true" />
							</button>
						</div>
					</div>
					<ul ref="track" class="slider__track" :aria-busy="isFiltering" @scroll="updateEnds">
						<li v-for="(event, index) in events" :key="`${event.id}-${index}`">
							<EventCard :event="event" />
						</li>
					</ul>
				</div>
			</template>
		</div>
	</section>
</template>

<style scoped>
.tags {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem;
	margin-top: 1.75rem;
}

.tag {
	min-height: 34px;
	padding: 0 0.85rem;
	border: 1px solid var(--border-strong);
	background: transparent;
	color: var(--text);
	font-family: var(--font-mono);
	font-size: 0.7rem;
	letter-spacing: 0.08em;
	text-transform: uppercase;
	cursor: pointer;
}

.tag.is-active {
	background: var(--text);
	color: var(--on-accent);
}

.state {
	margin-top: 1.5rem;
	color: var(--text-muted);
}

.slider {
	margin-top: 1.5rem;
}

.slider__bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 0.85rem;
}

.slider__count {
	font-size: 0.68rem;
	letter-spacing: 0.12em;
	text-transform: uppercase;
	color: var(--text-muted);
}

.slider__nav {
	display: flex;
	gap: 0.4rem;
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
	flex: 0 0 min(78vw, 340px);
	scroll-snap-align: start;
}
</style>
