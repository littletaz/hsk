<template>
  <section class="recall-step">
    <h2>Say it in Chinese</h2>
    <div class="recall-step__card" aria-live="polite">
      <span v-if="!checked" class="recall-step__emoji" aria-hidden="true">{{ word.emoji }}</span>
      <p class="recall-step__meaning">{{ word.senses.join(', ') }}</p>
      <p v-if="!checked" class="recall-step__context">As in: {{ phrase.en }}</p>
      <template v-else>
        <p class="recall-step__hanzi" lang="zh-Hant">{{ word.trad }}</p>
        <p class="recall-step__pinyin">{{ word.pinyin }}</p>
      </template>
    </div>
    <template v-if="checked">
      <SoundButton :playing="playing" @play="slow => say(word.trad, { slow })" />
      <PhraseText :phrase="phrase" :focus="word.trad" @play="say(phrase.trad)" />
    </template>
    <div class="recall-step__actions">
      <template v-if="!checked">
        <button class="button" type="button" @click="check">Check</button>
        <button class="button button--link" type="button" @click="$emit('skip')">
          I can't speak right now
        </button>
      </template>
      <div v-else class="recall-step__choices">
        <button class="button button--plain" type="button" @click="answer(false)">Not yet</button>
        <button class="button" type="button" @click="answer(true)">I had it right</button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import PhraseText from '../components/PhraseText.vue'
import SoundButton from '../components/SoundButton.vue'
import { getPhrase } from '../content/contentStore.js'
import { shuffle } from '../learning/shuffle.js'
import { useSpeech } from './useSpeech.js'

const props = defineProps({ words: { type: Array, required: true } })
// "answer" gives the first try only: (wordId, success).
const emit = defineEmits(['answer', 'progress', 'skip', 'done'])

const { playing, say } = useSpeech()
const queue = ref(shuffle(props.words))
const checked = ref(false)
const word = computed(() => queue.value[0])
const phrase = computed(() => getPhrase(word.value.phrase))
const tried = new Set()



function check() {
  checked.value = true
  say(word.value.trad)
}



// A missed word comes back at the end, until the learner has it.
function answer(success) {
  const [current, ...rest] = queue.value
  if (!tried.has(current.id)) emit('answer', current.id, success)
  tried.add(current.id)
  const remaining = success ? rest : [...rest, current]
  if (!remaining.length) {
    emit('done')
    return
  }
  queue.value = remaining
  checked.value = false
  emit('progress', props.words.length - remaining.length)
}
</script>

<style lang="scss" scoped>
.recall-step {
  display: flex;
  flex-direction: column;
  gap: 10px;
  text-align: center;

  &__card {
    padding: 10px 12px;
    border: 4px solid var(--ink);
    border-radius: 28px;
    background: var(--surface);
  }

  &__emoji {
    font-size: 44px;
    line-height: 1.2;
  }

  &__meaning {
    font-size: 21px;
  }

  &__context {
    margin-top: 6px;
    color: var(--ink-soft);
  }

  &__hanzi {
    font: 900 44px/1.2 var(--hanzi);
  }

  &__pinyin {
    font-size: 20px;
  }

  &__actions {
    margin-top: auto;
  }

  &__choices {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;

    .button {
      padding: 8px;
      font-size: 17px;
    }
  }
}
</style>
