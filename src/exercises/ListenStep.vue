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
import { toQuizItem } from '../learning/quizItem.js'

const props = defineProps({ lesson: { type: Object, required: true } })
defineEmits(['progress', 'done'])

const items = props.lesson.newWords.map(getWord).map(toQuizItem)
</script>
