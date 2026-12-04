<script setup lang="ts">
withDefaults(defineProps<{
	href: string;
	variant?: 'primary' | 'ghost' | 'inverse';
	size?: 'sm' | 'md';
	icon?: string;
}>(), {
	variant: 'primary',
	size: 'md',
	icon: undefined,
});
</script>

<template>
	<a :href="href" class="btn" :class="[`btn--${variant}`, `btn--${size}`]">
		<slot />
		<i v-if="icon" :class="icon" aria-hidden="true" />
	</a>
</template>

<style scoped>
.btn {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 0.5rem;
	border: 1px solid var(--border-strong);
	font-family: var(--font-mono);
	font-weight: 600;
	letter-spacing: 0.08em;
	text-transform: uppercase;
	white-space: nowrap;
	transition: background-color 0.15s ease, color 0.15s ease;
}

.btn--md {
	min-height: 44px;
	padding: 0 1.25rem;
	font-size: 0.75rem;
}

.btn--sm {
	min-height: 34px;
	padding: 0 0.9rem;
	font-size: 0.7rem;
}

.btn--primary {
	background-color: var(--text);
	color: var(--on-accent);
}

.btn--primary:hover {
	background-color: var(--bg);
	color: var(--text);
}

.btn--ghost {
	background-color: transparent;
	color: var(--text);
}

.btn--ghost:hover {
	background-color: var(--text);
	color: var(--on-accent);
}

.btn--inverse {
	border-color: var(--on-accent);
	background-color: var(--on-accent);
	color: var(--text);
}

.btn--inverse:hover {
	background-color: transparent;
	color: var(--on-accent);
}
</style>
