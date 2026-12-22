<template>
  <ChoiceQuiz
    title="What do you hear?"
    hint="Tap what it means."
    :items="items"
    @correct="id => markWord(id, SKILLS.understand)"
    @progress="units => $emit('progress', units)"
    @done="$emit('done')"
  />
</template>

<script setup>
import ChoiceQuiz from './ChoiceQuiz.vue'
import { getWord } from '../content/contentStore.js'
import { markWord, SKILLS } from '../learning/progressStore.js'

const props = defineProps({ lesson: { type: Object, required: true } })
defineEmits(['progress', 'done'])

const items = props.lesson.newWords.map(getWord).map(word => ({
  id: word.id,
  text: word.trad,
  pinyin: word.pinyin,
  label: word.emoji ? `${word.emoji} ${word.senses[0]}` : word.senses[0],
  picture: word.picture,
}))
</script>
