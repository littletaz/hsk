<template>
  <section class="casual-step">
    <header>
      <h2>How regulars say it</h2>
      <p>A more relaxed way. No test on this one.</p>
    </header>

    <PhraseText class="casual-step__phrase" :phrase="phrase" />
    <SoundButton :playing="playing" @play="slow => say(phrase.trad, { slow, who: 'me' })" />
    <p class="casual-step__note">{{ phrase.note }}</p>

    <button class="button casual-step__button" type="button" @click="$emit('done')">Continue</button>
  </section>
</template>

<script setup>
import { onMounted } from 'vue'
import PhraseText from '../components/PhraseText.vue'
import SoundButton from '../components/SoundButton.vue'
import { getPhrase } from '../content/contentStore.js'
import { useSpeech } from './useSpeech.js'

const props = defineProps({ step: { type: Object, required: true } })
defineEmits(['done'])

const { playing, say } = useSpeech()
const phrase = getPhrase(props.step.phrase)

onMounted(() => say(phrase.trad, { who: 'me' }))
</script>

<style lang="scss" scoped>
.casual-step {
  display: flex;
  flex-direction: column;
  gap: 14px;
  text-align: center;

  &__phrase {
    padding: 14px 12px;
    border: 4px solid var(--ink);
    border-radius: 28px;
    background: var(--surface);
  }

  &__note {
    color: var(--ink-soft);
  }

  &__button {
    margin-top: auto;
  }
}
</style>
