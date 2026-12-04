<template>
	<a href="#top" class="brand" aria-label="Musée 2046, retour en haut">
		<svg class="brand__mark" viewBox="0 0 24 24" aria-hidden="true">
			<path d="M4 3h16M4 21h16M7 3v1.5h10V3M7 21v-1.5h10V21M10 4.5v15M14 4.5v15" fill="none" stroke="currentColor" stroke-width="1.6" />
		</svg>
		<span class="brand__name">Musée<span class="mono">2046</span></span>
	</a>
</template>

<style scoped>
.brand {
	display: inline-flex;
	align-items: center;
	gap: 0.6rem;
}

.brand__mark {
	width: 28px;
	height: 28px;
}

.brand__name {
	display: inline-flex;
	gap: 0.35rem;
	font-size: 0.85rem;
	font-weight: 700;
	letter-spacing: 0.06em;
	text-transform: uppercase;
}

.brand__name .mono {
	font-weight: 500;
	color: var(--text-muted);
}
</style>
