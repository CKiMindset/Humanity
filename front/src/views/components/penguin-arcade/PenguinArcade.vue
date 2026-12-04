<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { DEFAULT_TARGETS, PenguinEngine } from './engine'
import type { GameMode, GameStats, GameTheme } from './model'
import './penguin-arcade.css'

const props = withDefaults(defineProps<{
  target?: string | HTMLElement
  initialMode?: GameMode
  targetSelector?: string
  maxTargets?: number
  showLauncher?: boolean
  launcherLabel?: string
}>(), { target: '#game-content', initialMode: 'adventure', targetSelector: DEFAULT_TARGETS, maxTargets: 1500, showLauncher: true })
const emit = defineEmits<{
  start: [mode: GameMode]; stop: []; 'mode-change': [mode: GameMode]; 'theme-change': [theme: GameTheme]; 'stats-change': [stats: GameStats]; error: [message: string]
}>()
const active = ref(false), paused = ref(false), mode = ref<GameMode>(props.initialMode), theme = ref<GameTheme>('classic')
const stats = ref<GameStats>({ destroyed: 0, total: 0, percent: 0 })
const error = ref(''), canvas = ref<HTMLCanvasElement | null>(null)
let engine: PenguinEngine | null = null
let generation = 0
let starting = false

async function start(selectedMode: GameMode = props.initialMode): Promise<void> {
  if (active.value || starting) { if (engine) setMode(selectedMode); return }
  starting = true
  const ticket = ++generation
  error.value = ''
  try {
    const target = typeof props.target === 'string' ? document.querySelector(props.target) : props.target
    if (!(target instanceof HTMLElement) || !target.isConnected) throw new Error('Zone de jeu introuvable. Vérifiez la propriété target.')
    mode.value = selectedMode; theme.value = 'classic'; paused.value = false; active.value = true
    await nextTick()
    if (ticket !== generation || !active.value) return
    if (!canvas.value) throw new Error('Impossible de créer le canvas.')
    engine = new PenguinEngine({target,canvas:canvas.value,mode:mode.value,selector:props.targetSelector,maxTargets:props.maxTargets,callbacks:{
      stats: value => {stats.value = value; emit('stats-change', value)},
      theme: value => {theme.value = value; emit('theme-change', value)},
      exit: stop,
    }})
    engine.start(); emit('start', mode.value)
  } catch (e: unknown) {
    engine?.dispose(); engine = null; active.value = false
    error.value = e instanceof Error ? e.message : 'Impossible de démarrer le jeu.'
    emit('error', error.value)
  } finally { if(ticket === generation) starting = false }
}
function stop(): void {
  ++generation; starting = false
  const wasActive = active.value
  engine?.dispose(); engine = null; active.value = false; paused.value = false; theme.value = 'classic'
  stats.value = { destroyed: 0, total: 0, percent: 0 }
  if(wasActive) emit('stop')
}
function setMode(value: GameMode): void {
  if(mode.value === value) return
  mode.value = value; engine?.setMode(value); emit('mode-change', value); canvas.value?.focus({preventScroll:true})
}
function togglePause(): void {paused.value = !paused.value; engine?.setPaused(paused.value); if(!paused.value) canvas.value?.focus({preventScroll:true})}
function reset(): void {engine?.reset(); canvas.value?.focus({preventScroll:true})}
function setTheme(value: GameTheme): void {engine?.setTheme(value)}
// Stop when the host changes the target/selection configuration.
watch(() => [props.target, props.targetSelector, props.maxTargets], () => {if(active.value) stop()})
onBeforeUnmount(stop)
defineExpose({ start, stop, setMode, reset, setTheme })
</script>

<template>
  <Teleport to="body">
    <div v-if="!active && showLauncher" class="pa-launcher" data-penguin-overlay data-penguin-ignore>
      <button type="button" class="pa-launch-button" @click="start()"><span aria-hidden="true">🐧</span> {{ launcherLabel }}</button>
      <p v-if="error" class="pa-error" role="alert">{{ error }}</p>
    </div>
    <div v-if="active" class="pa-overlay" :class="{'pa-vice':theme === 'vice-city'}" data-penguin-overlay data-penguin-ignore>
      <canvas ref="canvas" class="pa-canvas" :class="{'pa-combat': mode === 'combat' && !paused}" tabindex="0" aria-label="Zone de jeu Penguin Arcade. Flèches pour se déplacer, espace pour sauter, Échap pour quitter." />
      <section class="pa-hud" aria-label="Contrôles du jeu">
        <div class="pa-brand"><span class="pa-brand-icon" aria-hidden="true">🐧</span><div><strong>Penguin Arcade</strong><small>{{ theme === 'vice-city' ? 'VICE CITY · 1986' : 'WEBSITE PLAYGROUND' }}</small></div></div>
        <div class="pa-modes" role="group" aria-label="Mode de jeu">
          <button type="button" :aria-pressed="mode === 'adventure'" @click="setMode('adventure')">Aventure</button>
          <button type="button" :aria-pressed="mode === 'combat'" @click="setMode('combat')">Combat</button>
        </div>
        <div class="pa-stats"><div class="pa-statline"><span>{{ mode === 'combat' ? 'Site détruit' : 'Exploration' }}</span><strong>{{ stats.percent }} %</strong></div><progress :value="stats.percent" max="100" aria-label="Progression de destruction"/><small>{{ stats.destroyed }} / {{ stats.total }} éléments</small></div>
        <div class="pa-actions"><button type="button" :aria-pressed="paused" @click="togglePause">{{ paused ? 'Reprendre' : 'Pause' }}</button><button type="button" @click="reset">Réinitialiser</button><button type="button" class="pa-exit" @click="stop">Quitter <kbd>Esc</kbd></button></div>
      </section>
      <aside class="pa-help" aria-label="Commandes"><strong>{{ mode === 'adventure' ? 'Exploration libre' : 'Blaster équipé' }}</strong><span>← → / Q D · Se déplacer</span><span>Espace / ↑ · Sauter (maintenir : voler)</span><span>↓ / S · Traverser les plateformes</span><span v-if="mode === 'combat'">Souris · Viser et tirer (clic gauche)</span><span v-if="theme === 'vice-city'" class="pa-secret">★ Code secret activé</span></aside>
      <div v-if="paused" class="pa-pause"><strong>En pause</strong><button type="button" @click="togglePause">Reprendre la partie</button></div>
    </div>
  </Teleport>
</template>
