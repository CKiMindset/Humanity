<script setup lang="ts">
import { RouterView } from 'vue-router';
import SiteFooter from '@/views/components/layout/SiteFooter.vue';
import SiteHeader from '@/views/components/layout/SiteHeader.vue';
</script>

<template>
	<SiteHeader />
	<main>
		<RouterView />
	</main>
	<SiteFooter />
</template>
