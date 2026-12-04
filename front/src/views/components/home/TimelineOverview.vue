<script setup lang="ts">
import { computed, ref } from 'vue';
import { eraOf, eras, MUSEUM_END, MUSEUM_START } from '@/content/eras';
import type { EventInterface } from '@/interfaces/EventInterface';
import SectionHeading from '@/views/components/ui/SectionHeading.vue';

const props = defineProps<{
	events: EventInterface[];
}>();

const span = MUSEUM_END - MUSEUM_START;
const position = (year: number) => `${((year - MUSEUM_START) / span) * 100}%`;

const ticks = Array.from({ length: span + 1 }, (_, offset) => {
	const year = MUSEUM_START + offset;

	return { year, kind: offset % 10 === 0 ? 'major' : offset % 5 === 0 ? 'mid' : 'minor' };
});

interface YearGroup {
	year: number;
	eraId: string;
	items: { id: number; title: string }[];
}

const groups = computed(() => {
	const byYear = new Map<number, YearGroup>();

	for (const event of props.events) {
		const year = new Date(event.date).getFullYear();
		if (Number.isNaN(year)) {
			continue;
		}
		const group = byYear.get(year) ?? { year, eraId: eraOf(year)?.id ?? '', items: [] };
		group.items.push({ id: event.id, title: event.title });
		byYear.set(year, group);
	}

	return [...byYear.values()].sort((a, b) => a.year - b.year);
});

const activeYear = ref<number | null>(null);
const active = computed(() => groups.value.find((group) => group.year === activeYear.value));
const scroller = ref<HTMLElement | null>(null);
const track = ref<HTMLElement | null>(null);

function showYear(year: number): void {
	activeYear.value = year;
}

function focusYear(year: number): void {
	showYear(year);
	const scrollerEl = scroller.value;
	const trackEl = track.value;
	if (!scrollerEl || !trackEl) {
		return;
	}
	const ratio = (year - MUSEUM_START) / span;
	scrollerEl.scrollTo({
		left: ratio * trackEl.clientWidth - scrollerEl.clientWidth / 2,
		behavior: 'smooth',
	});
}
</script>

<template>
	<section id="frise" class="section">
		<div class="container">
			<SectionHeading
				kicker="Frise chronologique"
				title="40 ans en un coup d'œil"
				lede="De la première poche connectée à la courbe des émissions qui s'inverse : chaque point est une salle à visiter."
			/>
			<div class="overview">
				<div ref="scroller" class="overview__scroller">
				<div ref="track" class="overview__track">
					<a
						v-for="era in eras"
						:key="era.id"
						:href="`#${era.id}`"
						class="overview__era"
						:style="{ left: position(era.start), width: `calc(${position(era.end)} - ${position(era.start)})` }"
					>
						<span class="mono">{{ era.room }}</span> {{ era.shortTitle }}
					</a>
					<div class="overview__axis" aria-hidden="true" />
					<span
						v-for="tick in ticks"
						:key="tick.year"
						class="overview__tick"
						:class="`overview__tick--${tick.kind}`"
						:style="{ left: position(tick.year) }"
						:aria-hidden="tick.kind !== 'major'"
					>
						<button
							v-if="tick.kind === 'major'"
							type="button"
							class="overview__tick-label mono"
							@click="focusYear(tick.year)"
						>
							{{ tick.year }}
						</button>
					</span>
					<button
						v-for="group in groups"
						:key="group.year"
						type="button"
						class="overview__marker"
						:class="{ 'is-active': activeYear === group.year }"
						:style="{ left: position(group.year) }"
						:aria-label="`${group.year}, ${group.items.length} réussites`"
						@mouseenter="showYear(group.year)"
						@focus="showYear(group.year)"
						@click="focusYear(group.year)"
					/>
				</div>
				</div>
				<p class="overview__now mono">{{ MUSEUM_END }} · Aujourd'hui</p>
				<div class="overview__detail" aria-live="polite">
					<p v-if="!active" class="overview__hint">Survolez un point pour lire les réussites de l'année.</p>
					<template v-else>
						<p class="overview__detail-year mono">{{ active.year }}</p>
						<ul class="overview__detail-list">
							<li v-for="item in active.items" :key="item.id">{{ item.title }}</li>
						</ul>
					</template>
				</div>
			</div>
		</div>
	</section>
</template>

<style scoped>
.overview {
	margin-top: 2.5rem;
}

.overview__scroller {
	overflow-x: auto;
	padding-bottom: 0.35rem;
}

.overview__track {
	position: relative;
	min-width: 1680px;
	height: 108px;
}

.overview__era {
	position: absolute;
	top: 0;
	display: flex;
	align-items: center;
	gap: 0.5rem;
	height: 30px;
	padding: 0 0.75rem;
	border-right: 2px solid var(--bg);
	background-color: var(--text);
	color: var(--on-accent);
	font-size: 0.7rem;
	font-weight: 600;
	letter-spacing: 0.08em;
	text-transform: uppercase;
	transition: opacity 0.15s ease;
}

.overview__era:hover {
	opacity: 0.8;
}

.overview__era .mono {
	opacity: 0.6;
}

.overview__axis {
	position: absolute;
	top: 60px;
	right: 0;
	left: 0;
	height: 1.5px;
	background-color: var(--text);
}

.overview__tick {
	position: absolute;
	top: 60px;
	width: 1px;
	background-color: var(--text);
}

.overview__tick--minor {
	height: 5px;
	opacity: 0.4;
}

.overview__tick--mid {
	height: 9px;
}

.overview__tick--major {
	top: 52px;
	height: 18px;
	width: 1.5px;
}

.overview__tick-label {
	position: absolute;
	top: 22px;
	left: 0;
	padding: 0;
	border: 0;
	background: transparent;
	color: inherit;
	font-size: 0.65rem;
	font-weight: 600;
	cursor: pointer;
	transform: translateX(-50%);
}

.overview__tick-label:hover {
	text-decoration: underline;
}

.overview__marker {
	position: absolute;
	top: 55px;
	left: 0;
	width: 12px;
	height: 12px;
	margin-left: -6px;
	padding: 0;
	border: 1.5px solid var(--text);
	background-color: var(--bg);
	cursor: pointer;
}

.overview__marker:hover,
.overview__marker.is-active {
	background-color: var(--text);
}

.overview__now {
	width: fit-content;
	margin-top: 0.45rem;
	margin-left: auto;
	padding: 0.35rem 0.6rem;
	background-color: var(--text);
	color: var(--on-accent);
	font-size: 0.65rem;
	letter-spacing: 0.1em;
	text-transform: uppercase;
}

.overview__detail {
	max-height: 12rem;
	margin-top: 0.85rem;
	overflow-y: auto;
}

.overview__hint {
	color: var(--text-muted);
	font-size: 0.9rem;
}

.overview__detail-year {
	font-size: 0.8rem;
	letter-spacing: 0.12em;
	color: var(--text-muted);
}

.overview__detail-list {
	margin: 0.4rem 0 0;
	padding: 0;
	list-style: none;
}

.overview__detail-list li + li {
	margin-top: 0.25rem;
}

.overview__detail-list li {
	font-size: 0.95rem;
	font-weight: 600;
	line-height: 1.35;
	text-transform: uppercase;
}
</style>
