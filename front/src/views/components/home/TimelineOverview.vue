<script setup lang="ts">
import { computed } from 'vue';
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

const markers = computed(() => props.events.map((event) => ({
	id: event.id,
	year: new Date(event.date).getFullYear(),
	title: event.title,
	eraId: eraOf(new Date(event.date).getFullYear())?.id ?? '',
})));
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
				<div class="overview__track">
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
						aria-hidden="true"
					>
						<span v-if="tick.kind === 'major'" class="overview__tick-label mono">{{ tick.year }}</span>
					</span>
					<a
						v-for="(marker, index) in markers"
						:key="marker.id"
						:href="`#${marker.eraId}`"
						class="overview__marker"
						:class="`overview__marker--row${index % 3}`"
						:style="{ left: position(marker.year) }"
					>
						<span class="overview__marker-year mono">{{ marker.year }}</span>
						<span class="overview__marker-title">{{ marker.title }}</span>
					</a>
					<span class="overview__now mono" :style="{ left: position(MUSEUM_END) }">{{ MUSEUM_END }} · Aujourd'hui</span>
				</div>
			</div>
		</div>
	</section>
</template>

<style scoped>
.overview {
	margin-top: 2.5rem;
	overflow-x: auto;
	padding-bottom: 0.5rem;
}

.overview__track {
	position: relative;
	min-width: 1000px;
	height: 290px;
	margin-right: 7rem;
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
	transform: translateX(-50%);
	font-size: 0.65rem;
	font-weight: 600;
}

.overview__marker {
	position: absolute;
	top: 60px;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	padding: 40px 0 0 0.5rem;
	border-left: 1px dashed var(--text);
	transform: translateX(-0.5px);
}

.overview__marker::before {
	content: '';
	position: absolute;
	top: -4px;
	left: -5px;
	width: 9px;
	height: 9px;
	border: 1.5px solid var(--text);
	background-color: var(--bg);
	transition: background-color 0.15s ease;
}

.overview__marker:hover::before {
	background-color: var(--text);
}

.overview__marker--row1 {
	padding-top: 88px;
}

.overview__marker--row2 {
	padding-top: 136px;
}

.overview__marker-year {
	font-size: 0.65rem;
	color: var(--text-muted);
}

.overview__marker-title {
	max-width: 8rem;
	font-size: 0.75rem;
	font-weight: 600;
	line-height: 1.2;
	text-transform: uppercase;
}

.overview__marker:hover .overview__marker-title {
	text-decoration: underline;
}

.overview__now {
	position: absolute;
	bottom: 0;
	transform: translateX(-100%);
	padding: 0.35rem 0.6rem;
	background-color: var(--text);
	color: var(--on-accent);
	font-size: 0.65rem;
	letter-spacing: 0.1em;
	text-transform: uppercase;
	white-space: nowrap;
}
</style>
