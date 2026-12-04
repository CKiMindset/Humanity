<script setup lang="ts">
import { computed, ref } from 'vue';
import type { EventInterface } from '@/interfaces/EventInterface';

const props = defineProps<{
	event: EventInterface;
}>();

const pictureFailed = ref(false);

const year = computed(() => {
	const date = new Date(props.event.date);
	if (Number.isNaN(date.getTime())) {
		return '';
	}

	return String(date.getFullYear());
});

const picture = computed(() => {
	const path = props.event.picturePath;
	if (!path || pictureFailed.value) {
		return '';
	}
	if (/^https?:\/\//.test(path) || path.startsWith('/')) {
		return path;
	}
	const base = String(import.meta.env.VITE_APP_BASE_API_URL ?? '').replace(/\/$/, '');

	return `${base}/${path}`;
});

const sourceUrl = computed(() => {
	const value = props.event.source?.trim() ?? '';
	return /^https?:\/\//i.test(value) ? value : '';
});

const sourceLabel = computed(() => {
	if (!sourceUrl.value) {
		return props.event.source?.trim() ?? '';
	}
	try {
		return new URL(sourceUrl.value).hostname.replace(/^www\./, '');
	} catch {
		return 'Source';
	}
});
</script>

<template>
	<article class="card">
		<header class="card__head">
			<p class="card__meta">
				<span class="card__year">{{ year }}</span>
				<span v-if="event.tags[0]" class="card__category mono">{{ event.tags[0] }}</span>
			</p>
			<img
				v-if="picture"
				class="card__picture"
				:src="picture"
				:alt="event.title"
				@error="pictureFailed = true"
			>
			<span v-else class="card__picture card__picture--empty" role="img" :aria-label="event.title" />
		</header>
		<div class="card__body">
			<h3 class="card__title">{{ event.title }}</h3>
			<p v-if="event.description" class="card__text">{{ event.description }}</p>
		</div>
		<p v-if="sourceLabel" class="card__source mono">
			<a v-if="sourceUrl" :href="sourceUrl" target="_blank" rel="noopener noreferrer">Source · {{ sourceLabel }}</a>
			<span v-else>Source · {{ sourceLabel }}</span>
		</p>
	</article>
</template>

<style scoped>
.card {
	position: relative;
	display: flex;
	flex-direction: column;
	height: 22rem;
	padding: 1.25rem;
	border: 1px solid var(--border);
	background-color: var(--bg);
	transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.card:hover {
	border-color: var(--border-strong);
	box-shadow: 4px 4px 0 var(--text);
}

.card__head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding-bottom: 1rem;
	border-bottom: 1px dashed var(--border);
}

.card__picture {
	flex-shrink: 0;
	width: 112px;
	height: 112px;
	margin-top: -3.25rem;
	object-fit: cover;
	object-position: center;
	border: 1.5px solid var(--border-strong);
	border-radius: 50%;
	background-color: var(--bg);
	box-shadow: 4px 4px 0 var(--text);
}

.card__picture--empty {
	background-color: var(--surface);
	background-image:
		linear-gradient(var(--grid) 1px, transparent 1px),
		linear-gradient(90deg, var(--grid) 1px, transparent 1px);
	background-size: 8px 8px;
}

.card__meta {
	display: flex;
	flex-direction: column;
	line-height: 1.25;
}

.card__year {
	font-size: 1.05rem;
	font-weight: 700;
}

.card__category {
	font-size: 0.65rem;
	letter-spacing: 0.12em;
	text-transform: uppercase;
	color: var(--text-muted);
}

.card__body {
	flex: 1;
	min-height: 0;
	margin-top: 1.1rem;
	overflow-y: auto;
	scrollbar-width: thin;
}

.card__title {
	font-size: 1rem;
	font-weight: 700;
	letter-spacing: -0.01em;
	text-transform: uppercase;
}

.card__text {
	margin-top: 0.5rem;
	font-size: 0.88rem;
	color: var(--text-muted);
}

.card__source {
	flex-shrink: 0;
	margin-top: 0.85rem;
	font-size: 0.68rem;
	letter-spacing: 0.04em;
	color: var(--text-muted);
}

.card__source a {
	color: inherit;
	text-decoration: underline;
}
</style>
