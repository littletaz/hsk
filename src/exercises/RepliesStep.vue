<template>
  <ChoiceQuiz
    title="You speak. They answer."
    hint="Catch one word, that's enough."
    :items="items"
    who="them"
    :prelude="getPhrase(step.after)"
    @progress="units => $emit('progress', units)"
    @done="$emit('done')"
  />
</template>

<script setup>
import ChoiceQuiz from './ChoiceQuiz.vue'
import { getPhrase } from '../content/contentStore.js'

const props = defineProps({ step: { type: Object, required: true } })
defineEmits(['progress', 'done'])

const items = props.step.replies.map(({ phrase, outcome }) => ({
  id: phrase,
  text: getPhrase(phrase).trad,
  pinyin: getPhrase(phrase).pinyin,
  label: outcome,
}))
</script>
