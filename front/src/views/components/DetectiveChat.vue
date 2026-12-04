<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from 'vue';

interface HistoryMessage {
	role: 'user' | 'model';
	parts: { text: string }[];
}

interface InterrogationReply {
	reply: string;
	updatedHistory: HistoryMessage[];
	turn: number;
	maxTurns: number;
	isFinal: boolean;
	degraded: boolean;
}

const openingQuestion = 'Inspecteur Turing. Ici, même les grille-pains ont un alibi. Quelle petite contrariété t’a fait râler aujourd’hui ?';
const dialog = ref<HTMLDialogElement>();
const launcher = ref<HTMLButtonElement>();
const transcript = ref<HTMLElement>();
const answerField = ref<HTMLTextAreaElement>();
const verdict = ref<HTMLElement>();
const draft = ref('');
const rounds = ref<{ answer: string; result: InterrogationReply }[]>([]);
const latest = ref<InterrogationReply>();
const pending = ref(false);
const error = ref('');
let request: AbortController | undefined;
let firstInput: number | undefined;
let hasPasted = false;
let backspaceCount = 0;

function resetMetrics() {
	firstInput = undefined;
	hasPasted = false;
	backspaceCount = 0;
}

function setVerdict(element: unknown) {
	verdict.value = element instanceof HTMLElement ? element : undefined;
}

function openChat() {
	dialog.value?.showModal();
	void scrollToLatest();
	if (latest.value?.isFinal) verdict.value?.focus();
	else answerField.value?.focus();
}

function cancelRequest() {
	request?.abort();
	request = undefined;
	pending.value = false;
}

function closeChat() {
	cancelRequest();
	dialog.value?.close();
	launcher.value?.focus();
}

function restart() {
	rounds.value = [];
	latest.value = undefined;
	draft.value = '';
	error.value = '';
	resetMetrics();
	void nextTick(() => answerField.value?.focus());
}

function trackInput() {
	firstInput ??= performance.now();
}

function handleKeydown(event: KeyboardEvent) {
	if (event.isComposing) return;
	if (event.key === 'Backspace') backspaceCount += 1;
	if (event.key === 'Enter' && !event.shiftKey) {
		event.preventDefault();
		void sendAnswer();
	}
}

async function scrollToLatest() {
	await nextTick();
	if (transcript.value) transcript.value.scrollTop = transcript.value.scrollHeight;
}

async function sendAnswer() {
	const answer = draft.value.trim();
	if (!answer || pending.value || latest.value?.isFinal) return;

	const controller = new AbortController();
	request = controller;
	pending.value = true;
	error.value = '';
	void scrollToLatest();

	try {
		const baseUrl = String(import.meta.env.VITE_APP_BASE_API_URL ?? '').replace(/\/$/, '');
		const response = await fetch(`${baseUrl}/api/interrogate`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			signal: controller.signal,
			body: JSON.stringify({
				userMessage: answer,
				history: latest.value?.updatedHistory ?? [],
				metrics: {
					hasPasted,
					typingDurationSec: firstInput === undefined ? 0 : (performance.now() - firstInput) / 1000,
					backspaceCount,
				},
			}),
		});
		if (!response.ok) throw new Error('Interrogation indisponible');
		const result = await response.json() as InterrogationReply;
		if (controller.signal.aborted) return;

		rounds.value.push({ answer, result });
		latest.value = result;
		draft.value = '';
		resetMetrics();
	} catch {
		if (!controller.signal.aborted) {
			error.value = 'La ligne a coupé. Ta réponse est toujours là, tu peux la renvoyer.';
		}
	} finally {
		if (request === controller) {
			request = undefined;
			pending.value = false;
			await scrollToLatest();
			if (dialog.value?.open && !request) {
				if (latest.value?.isFinal) verdict.value?.focus();
				else answerField.value?.focus();
			}
		}
	}
}

onBeforeUnmount(cancelRequest);
</script>

<template>
	<button ref="launcher" class="detective-launch" type="button" aria-haspopup="dialog" @click="openChat">
		<span class="detective-dot" aria-hidden="true"></span>
		Détective IA
	</button>

	<dialog ref="dialog" class="detective" aria-labelledby="detective-title" @cancel.prevent="closeChat">
		<header class="detective-header">
			<div>
				<p class="kicker">To IA or not to BE</p>
				<h2 id="detective-title" class="display">Inspecteur Turing</h2>
			</div>
			<button class="detective-close" type="button" aria-label="Quitter l’interrogatoire" @click="closeChat">
				<i class="ri-close-line" aria-hidden="true"></i>
			</button>
		</header>

		<div class="detective-progress">
			<span>{{ latest?.isFinal ? 'Dossier classé' : `Réponse ${(latest?.turn ?? 0) + 1} sur ${latest?.maxTurns ?? 6}` }}</span>
			<progress
				:value="latest?.turn ?? 0"
				:max="latest?.maxTurns ?? 6"
				aria-label="Réponses enregistrées"
			/>
		</div>

		<section ref="transcript" class="detective-transcript" role="log" aria-label="Conversation avec l’inspecteur">
			<article class="detective-message">
				<strong>Turing</strong>
				<p>{{ openingQuestion }}</p>
			</article>
			<template v-for="{ answer, result } in rounds" :key="result.turn">
				<article class="detective-message detective-message--user">
					<strong>Vous</strong>
					<p>{{ answer }}</p>
				</article>
				<article class="detective-message" :class="{ 'detective-message--verdict': result.isFinal }">
					<h3 v-if="result.isFinal" :ref="setVerdict" tabindex="-1">Verdict de Turing</h3>
					<strong v-else>Turing</strong>
					<p>{{ result.reply }}</p>
					<small v-if="result.degraded">Réponse en mode secours</small>
				</article>
			</template>
			<template v-if="pending">
				<article class="detective-message detective-message--user">
					<strong>Vous</strong>
					<p>{{ draft.trim() }}</p>
				</article>
				<p class="detective-thinking">Turing examine ta réponse<span aria-hidden="true">…</span></p>
			</template>
		</section>

		<footer class="detective-footer">
			<button v-if="latest?.isFinal" class="detective-action" type="button" @click="restart">Nouvelle enquête</button>
			<form v-else @submit.prevent="sendAnswer">
				<p v-if="error" class="detective-error" role="alert">{{ error }}</p>
				<div class="detective-compose">
					<textarea
						ref="answerField"
						v-model="draft"
						rows="2"
						maxlength="1500"
						aria-label="Ta réponse"
						placeholder="Écris ta réponse…"
						:readonly="pending"
						@input="trackInput"
						@paste="hasPasted = true"
						@keydown="handleKeydown"
					/>
					<button class="detective-action" type="submit" :disabled="pending || !draft.trim()">Envoyer</button>
				</div>
				<p class="detective-note">Turing observe le collage, le temps de saisie et les effacements.</p>
			</form>
		</footer>
	</dialog>
</template>

<style scoped src="./detective-chat.css"></style>

