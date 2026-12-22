<template>
  <ChoiceQuiz
    :title="step.title"
    hint="Listen, then tap the sound you heard."
    :items="items"
    @progress="units => $emit('progress', units)"
    @done="$emit('done')"
  />
</template>

<script setup>
import ChoiceQuiz from './ChoiceQuiz.vue'

const props = defineProps({ step: { type: Object, required: true } })
defineEmits(['progress', 'done'])

const items = props.step.items.map(({ trad, pinyin, label }) => ({
  id: trad,
  text: trad,
  pinyin,
  label: `${pinyin} · ${label}`,
}))
</script>
