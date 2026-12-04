<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { eraOf, eras } from '@/content/eras';
import type { EraInterface } from '@/interfaces/EraInterface';
import type { EventInterface } from '@/interfaces/EventInterface';
import EventService from '@/services/EventService';
import AccessibilitySection from '@/views/components/home/AccessibilitySection.vue';
import CtaBanner from '@/views/components/home/CtaBanner.vue';
import EraSection from '@/views/components/home/EraSection.vue';
import HeroSection from '@/views/components/home/HeroSection.vue';
import TimelineOverview from '@/views/components/home/TimelineOverview.vue';
import Events from '@/views/components/Events.vue';

const events = ref<EventInterface[]>([]);

onMounted(async () => {
	try {
		events.value = await new EventService().getEvents();
	} catch (error) {
		console.error('Error fetching events:', error);
	}
});

function eventsFor(era: EraInterface): EventInterface[] {
	return events.value.filter((event) => eraOf(new Date(event.date).getFullYear())?.id === era.id);
}
</script>

<template>
	<HeroSection :event-count="events.length" />
	<TimelineOverview :events="events" />
	<div id="salles">
		<EraSection
			v-for="(era, index) in eras"
			:key="era.id"
			:era="era"
			:level="index + 1"
			:events="eventsFor(era)"
		/>
	</div>
	<Events />
	<AccessibilitySection />
	<CtaBanner />
</template>
