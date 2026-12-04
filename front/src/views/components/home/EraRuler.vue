<script setup lang="ts">
import { computed } from 'vue';
import type { EraInterface } from '@/interfaces/EraInterface';

const props = defineProps<{
	era: EraInterface;
	years: number[];
}>();

const ticks = computed(() => {
	const highlighted = new Set(props.years);

	return Array.from({ length: props.era.end - props.era.start + 1 }, (_, offset) => {
		const year = props.era.start + offset;
		const isHit = highlighted.has(year);
		const isBound = offset === 0 || year === props.era.end;
		const hasHitNextToIt = highlighted.has(year - 1) || highlighted.has(year + 1);

		return { year, isHit, showLabel: isHit || (isBound && !hasHitNextToIt) };
	});
});
</script>

<template>
	<div class="ruler" aria-hidden="true">
		<p class="ruler__label mono">Frise · Salle {{ era.room }}</p>
		<div class="ruler__scale">
			<span
				v-for="tick in ticks"
				:key="tick.year"
				class="ruler__tick"
				:class="{ 'is-hit': tick.isHit }"
			>
				<span v-if="tick.showLabel" class="ruler__year mono">{{ tick.year }}</span>
			</span>
		</div>
	</div>
</template>

<style scoped>
.ruler {
	margin-top: 2rem;
}

.ruler__label {
	margin-bottom: 0.6rem;
	font-size: 0.65rem;
	letter-spacing: 0.14em;
	text-align: center;
	text-transform: uppercase;
	color: var(--text-muted);
}

.ruler__scale {
	display: flex;
	justify-content: space-between;
	height: 34px;
	border-top: 1.5px solid var(--text);
}

.ruler__tick {
	position: relative;
	width: 1px;
	height: 8px;
	background-color: var(--text);
}

.ruler__tick.is-hit {
	width: 2px;
	height: 14px;
}

.ruler__tick.is-hit::before {
	content: '';
	position: absolute;
	top: -6px;
	left: -4px;
	width: 10px;
	height: 10px;
	background-color: var(--text);
}

.ruler__year {
	position: absolute;
	top: 18px;
	left: 0;
	transform: translateX(-50%);
	font-size: 0.62rem;
	font-weight: 600;
}

.ruler__tick:first-child .ruler__year {
	transform: none;
}

.ruler__tick:last-child .ruler__year {
	right: 0;
	left: auto;
	transform: none;
}
</style>
