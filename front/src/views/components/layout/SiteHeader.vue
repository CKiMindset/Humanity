<script setup lang="ts">
import { ref } from 'vue';
import BrandLogo from '@/views/components/ui/BrandLogo.vue';
import UiButton from '@/views/components/ui/UiButton.vue';

const links = [
	{ label: 'Frise', href: '#frise' },
	{ label: 'Salles', href: '#salles' },
	{ label: 'Visite guidée', href: '#visite-guidee' },
	{ label: 'Accessibilité', href: '#accessibilite' },
	{ label: 'Visiter', href: '#visiter' },
];

const isOpen = ref(false);
</script>

<template>
	<header class="site-header">
		<div class="container site-header__inner">
			<BrandLogo />
			<button
				class="site-header__toggle"
				type="button"
				:aria-expanded="isOpen"
				aria-controls="site-nav"
				@click="isOpen = !isOpen"
			>
				<i :class="isOpen ? 'ri-close-line' : 'ri-menu-line'" aria-hidden="true" />
				<span class="visually-hidden">Menu</span>
			</button>
			<nav id="site-nav" class="site-nav" :class="{ 'is-open': isOpen }" aria-label="Navigation principale">
				<a
					v-for="link in links"
					:key="link.href"
					:href="link.href"
					class="site-nav__link"
					@click="isOpen = false"
				>{{ link.label }}</a>
				<span class="site-nav__lang mono" aria-label="Langue : français">FR</span>
				<UiButton href="#visiter" size="sm" @click="isOpen = false">Réserver</UiButton>
			</nav>
		</div>
	</header>
</template>

<style scoped>
.site-header {
	position: sticky;
	top: 0;
	z-index: 10;
	border-bottom: 1px solid var(--border);
	background-color: rgba(255, 255, 255, 0.92);
	backdrop-filter: blur(8px);
}

.site-header__inner {
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: var(--header-h);
}

.site-nav {
	display: flex;
	align-items: center;
	gap: 2rem;
}

.site-nav__link {
	font-family: var(--font-mono);
	font-size: 0.72rem;
	letter-spacing: 0.12em;
	text-transform: uppercase;
	color: var(--text-muted);
	transition: color 0.15s ease;
}

.site-nav__link:hover {
	color: var(--text);
}

.site-nav__lang {
	padding-left: 2rem;
	border-left: 1px solid var(--border);
	font-size: 0.72rem;
	letter-spacing: 0.12em;
}

.site-header__toggle {
	display: none;
	width: 40px;
	height: 40px;
	border: 1px solid var(--border-strong);
	background: none;
	color: var(--text);
	font-size: 1.2rem;
	cursor: pointer;
}

@media (max-width: 860px) {
	.site-header__toggle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}

	.site-nav {
		position: absolute;
		top: var(--header-h);
		right: 0;
		left: 0;
		display: none;
		flex-direction: column;
		align-items: stretch;
		gap: 0;
		padding: 0.5rem var(--gutter) 1.25rem;
		border-bottom: 1px solid var(--border);
		background-color: var(--bg);
	}

	.site-nav.is-open {
		display: flex;
	}

	.site-nav__link {
		padding: 0.9rem 0;
		border-bottom: 1px dashed var(--border);
	}

	.site-nav__lang {
		padding: 0.9rem 0;
		border-left: 0;
	}
}
</style>
