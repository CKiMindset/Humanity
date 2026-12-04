<script setup lang="ts">
withDefaults(defineProps<{
	kicker: string;
	title: string;
	lede?: string;
	inverse?: boolean;
}>(), {
	lede: undefined,
	inverse: false,
});
</script>

<template>
	<div class="heading" :class="{ 'heading--inverse': inverse }">
		<p class="kicker">{{ kicker }}</p>
		<h2 class="heading__title display">{{ title }}</h2>
		<p v-if="lede" class="lede heading__lede">{{ lede }}</p>
	</div>
</template>

<style scoped>
.heading__title {
	margin-top: 1rem;
	font-size: clamp(1.9rem, 4.2vw, 3rem);
}

.heading__lede {
	margin-top: 0.9rem;
}

.heading--inverse .kicker {
	border-color: rgba(255, 255, 255, 0.35);
	color: rgba(255, 255, 255, 0.75);
}

.heading--inverse .lede {
	color: rgba(255, 255, 255, 0.7);
}
</style>
