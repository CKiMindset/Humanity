<script setup lang="ts">
import BrandLogo from '@/views/components/ui/BrandLogo.vue';

const links = [
	{ label: 'Frise', href: '#frise' },
	{ label: 'Salles', href: '#salles' },
	{ label: 'Visite guidée', href: '#visite-guidee' },
	{ label: 'Accessibilité', href: '#accessibilite' },
	{ label: 'Visiter', href: '#visiter' },
];
</script>

<template>
	<footer class="site-footer">
		<div class="container site-footer__inner">
			<div class="site-footer__brand">
				<BrandLogo />
				<p class="site-footer__address mono">Quai des Réussites, Paris · Ouvert tous les jours, 10 h – 20 h</p>
			</div>
			<nav class="site-footer__nav" aria-label="Pied de page">
				<a v-for="link in links" :key="link.href" :href="link.href">{{ link.label }}</a>
			</nav>
			<p class="site-footer__legal mono">© 2046 Musée des réussites de l'humanité</p>
		</div>
	</footer>
</template>

<style scoped>
.site-footer {
	padding: 2.5rem 0;
	border-top: 1px solid var(--border);
}

.site-footer__inner {
	display: grid;
	grid-template-columns: 1fr auto;
	gap: 1.5rem 2rem;
	align-items: start;
}

.site-footer__address,
.site-footer__legal {
	font-size: 0.7rem;
	letter-spacing: 0.06em;
	color: var(--text-muted);
}

.site-footer__address {
	margin-top: 0.75rem;
}

.site-footer__nav {
	display: flex;
	flex-wrap: wrap;
	gap: 1.75rem;
	font-family: var(--font-mono);
	font-size: 0.72rem;
	letter-spacing: 0.12em;
	text-transform: uppercase;
}

.site-footer__nav a:hover {
	text-decoration: underline;
}

.site-footer__legal {
	grid-column: 1 / -1;
	padding-top: 1.25rem;
	border-top: 1px dashed var(--border);
	text-align: right;
}

@media (max-width: 720px) {
	.site-footer__inner {
		grid-template-columns: 1fr;
	}

	.site-footer__legal {
		text-align: left;
	}
}
</style>
