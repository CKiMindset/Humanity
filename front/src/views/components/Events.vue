<script setup lang="ts">
import { onMounted, ref } from 'vue';
import Event from './Event.vue';
import { EventInterface } from '@/interfaces/EventInterface.js';
import EventService from '@/services/EventService.js';

const events = ref<EventInterface[]>([]);

onMounted(async () => {
	try {
		events.value = await new EventService().getEvents();
	} catch (error) {
		console.error('Error fetching events:', error);
	}
});
</script>

<template>
	<div class="event_container">
		<Event v-for="event in events" :key="event.id" :event="event" />
	</div>
</template>

<style scoped>
.event_container {
	display: flex;
	flex-direction: column;
	gap: 1rem;
	background-color: red;
}
</style>
