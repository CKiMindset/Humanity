<script setup lang="ts">
import SectionHeading from '@/views/components/ui/SectionHeading.vue';

const features = [
	{
		icon: 'ri-headphone-line',
		title: 'Audioguidé',
		text: 'Chaque salle est racontée en 12 langues, gratuitement, sur votre téléphone ou à l\'accueil.',
	},
	{
		icon: 'ri-hand-heart-line',
		title: 'Parcours tactile',
		text: 'Maquettes à toucher, cartels en braille et bandes de guidage au sol sur les 4 niveaux.',
	},
	{
		icon: 'ri-book-open-line',
		title: 'Facile à lire',
		text: 'Des textes en FALC et des visites en langue des signes chaque samedi.',
	},
	{
		icon: 'ri-contrast-2-line',
		title: 'Haut contraste',
		text: 'Une signalétique noir et blanc, lisible de loin, et des salles calmes pour faire une pause.',
	},
];
</script>

<template>
	<section id="accessibilite" class="section">
		<div class="container">
			<SectionHeading
				kicker="Accessibilité"
				title="Un musée pour toutes et tous"
				lede="L'histoire des réussites humaines appartient à tout le monde. Le parcours est pensé pour chaque visiteur."
			/>
			<ul class="features">
				<li v-for="feature in features" :key="feature.title" class="feature">
					<span class="feature__icon">
						<i :class="feature.icon" aria-hidden="true" />
					</span>
					<h3 class="feature__title">{{ feature.title }}</h3>
					<p class="feature__text">{{ feature.text }}</p>
				</li>
			</ul>
		</div>
	</section>
</template>

<style scoped>
.features {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	margin-top: 2.5rem;
	border: 1px solid var(--border-strong);
}

.feature {
	padding: 1.5rem 1.25rem;
}

.feature + .feature {
	border-left: 1px dashed var(--border);
}

.feature__icon {
	display: inline-grid;
	place-items: center;
	width: 44px;
	height: 44px;
	border: 1px solid var(--border-strong);
	font-size: 1.3rem;
}

.feature__title {
	margin-top: 1.1rem;
	font-size: 0.95rem;
	font-weight: 700;
	text-transform: uppercase;
}

.feature__text {
	margin-top: 0.5rem;
	font-size: 0.88rem;
	color: var(--text-muted);
}

@media (max-width: 900px) {
	.features {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.feature:nth-child(3) {
		border-left: 0;
	}

	.feature:nth-child(n + 3) {
		border-top: 1px dashed var(--border);
	}
}

@media (max-width: 520px) {
	.features {
		grid-template-columns: 1fr;
	}

	.feature + .feature {
		border-top: 1px dashed var(--border);
		border-left: 0;
	}
}
</style>
