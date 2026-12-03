<script setup lang="ts">
import { defineProps } from 'vue';
import { EventInterface } from '@/interfaces/EventInterface.js';

const props = defineProps<{
	event: EventInterface;
}>();
</script>

<template>
	<div class="event">
		<h1>{{ props.event.title }}</h1>
		<p>{{ props.event.description }}</p>
		<p>{{ props.event.date }}</p>
		<img :src="props.event.picturePath" alt="Event Image" />
		<p v-for="tag in props.event.tags" :key="tag">{{ tag }}</p>
	</div>
</template>

<style scoped>
.event {
	width: 100%;
	background-color: green;
}
</style>
