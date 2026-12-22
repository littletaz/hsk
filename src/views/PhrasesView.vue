<template>
  <main class="phrases-view">
    <header class="phrases-view__header">
      <RouterLink class="phrases-view__back" :to="{ name: 'home' }">‹ Today</RouterLink>
      <input
        v-model="query"
        class="phrases-view__search"
        type="search"
        placeholder="how much, toilet, bill…"
        aria-label="Search a phrase in English"
        autocomplete="off"
      >
    </header>

    <template v-if="query.trim()">
      <PhraseList :phrases="results" @open="open" />
      <p v-if="!results.length" class="phrases-view__empty">Nothing found. Try one simple word.</p>
    </template>
    <details v-for="(group, index) in phraseGroups" v-else :key="group.title" :open="index === 0">
      <summary class="phrases-view__title">
        {{ group.title }} <span>{{ group.phrases.length }}</span>
      </summary>
      <PhraseList :phrases="group.phrases" @open="open" />
    </details>

    <dialog ref="dialog" class="phrases-view__dialog" aria-label="Phrase" @close="close">
      <div v-if="shown" class="phrases-view__shown">
        <p
          class="phrases-view__hanzi"
          :class="{ 'phrases-view__hanzi--long': shown.trad.length > LONG_PHRASE }"
          lang="zh-Hant"
        >{{ shown.trad }}</p>
        <p class="phrases-view__pinyin">{{ shown.pinyin }}</p>
        <p>{{ shown.en }}</p>
        <p v-if="shown.note" class="phrases-view__note">{{ shown.note }}</p>
        <SoundButton :playing="playing" @play="slow => say(shown.trad, { slow })" />
        <button class="button button--plain" type="button" @click="dialog.close()">Close</button>
      </div>
    </dialog>
  </main>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import { stop } from '../audio/speech.js'
import PhraseList from '../components/PhraseList.vue'
import SoundButton from '../components/SoundButton.vue'
import { phraseGroups, searchPhrases } from '../content/phrasebook.js'
import { useSpeech } from '../exercises/useSpeech.js'

// From this number of characters, the largest size no longer fits a small phone.
const LONG_PHRASE = 8

const { playing, say } = useSpeech()
const query = ref('')
const results = computed(() => searchPhrases(query.value))
const shown = ref(null)
const dialog = ref(null)



// Silent on opening: the learner may only want to show the screen.
async function open(phrase) {
  shown.value = phrase
  await nextTick()
  dialog.value.showModal()
}



function close() {
  stop()
  shown.value = null
}
</script>

<style lang="scss" scoped>
.phrases-view {
  max-width: 480px;
  min-height: 100svh;
  margin: 0 auto;
  padding: 0 20px calc(24px + env(safe-area-inset-bottom));

  &__header {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 0;
    background: var(--ground);
  }

  &__back {
    flex: none;
    padding: 12px 0;
    color: var(--ink);
  }

  &__search {
    flex: 1;
    min-width: 0;
    min-height: 48px;
    padding: 0 14px;
    border: 3px solid var(--ink);
    border-radius: 16px;
    background: var(--surface);
    color: var(--ink);
    font: inherit;
  }

  &__title {
    padding: 14px 0;
    font-size: 19px;
    cursor: pointer;

    span {
      font-size: 15px;
      color: var(--ink-soft);
    }
  }

  &__empty {
    padding: 24px 0;
    text-align: center;
  }

  &__dialog {
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    padding: 20px 20px calc(20px + env(safe-area-inset-bottom));
    border: 0;
    background: var(--surface);
    color: var(--ink);
  }

  &__shown {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 14px;
    max-width: 480px;
    min-height: 100%;
    margin: 0 auto;
    text-align: center;
  }

  // Large enough for someone to read across a counter.
  &__hanzi {
    margin: auto 0 0;
    font: 900 clamp(44px, 16vw, 68px)/1.25 var(--hanzi);
    // Breaks at the punctuation, and inside a word only when the line is too long.
    word-break: keep-all;
    overflow-wrap: anywhere;

    &--long {
      font-size: clamp(32px, 10.5vw, 48px);
    }
  }

  &__pinyin {
    font-size: 21px;
  }

  &__note {
    font-size: 15px;
    color: var(--ink-soft);
  }

  &__shown .button {
    margin-top: auto;
  }
}
</style>
