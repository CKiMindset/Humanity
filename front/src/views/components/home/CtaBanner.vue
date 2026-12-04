<script setup lang="ts">
import SectionHeading from '@/views/components/ui/SectionHeading.vue';
import UiButton from '@/views/components/ui/UiButton.vue';
</script>

<template>
	<section id="visiter" class="cta">
		<div class="container">
			<div class="cta__box">
				<SectionHeading
					kicker="Préparer sa visite"
					title="Le temps presse."
					lede="Les plus belles réussites restent à écrire. Venez voir celles qui ont déjà changé le monde."
					inverse
				/>
				<div class="cta__actions">
					<UiButton href="#visiter" variant="inverse" icon="ri-arrow-right-line">Réserver ma visite</UiButton>
					<p class="cta__note mono">Entrée libre le premier dimanche du mois</p>
				</div>
			</div>
		</div>
	</section>
</template>

<style scoped>
.cta {
	padding: 0 0 clamp(3.5rem, 7vw, 5.5rem);
}

.cta__box {
	display: flex;
	flex-wrap: wrap;
	align-items: flex-end;
	justify-content: space-between;
	gap: 2rem;
	padding: clamp(2rem, 5vw, 3.5rem);
	background-color: var(--text);
	background-image:
		linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
		linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
	background-size: 24px 24px;
	color: var(--on-accent);
}

.cta__actions {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 0.85rem;
}

.cta__note {
	font-size: 0.65rem;
	letter-spacing: 0.12em;
	text-transform: uppercase;
	color: rgba(255, 255, 255, 0.6);
}
</style>
