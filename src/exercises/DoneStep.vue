<template>
  <section class="done-step">
    <header>
      <h2>Lesson done: {{ lesson.title }}</h2>
      <p v-if="words.length">{{ words.length }} new words, in {{ minutes }} min.</p>
    </header>

    <div class="done-step__cards" :class="{ 'done-step__cards--many': words.length > 4 }">
      <HanziCard
        v-for="word in words"
        :key="word.id"
        :word="word"
        :state="coloured ? getWordState(word.id) : 'new'"
      />
    </div>

    <div class="done-step__actions">
      <button class="button" type="button" @click="$emit('done')">Finish for today</button>
      <button v-if="following" class="button button--plain" type="button" @click="$emit('next-lesson')">
        Next: {{ following.title }}
      </button>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import HanziCard from '../components/HanziCard.vue'
import { getLessonAfter, getWord } from '../content/contentStore.js'
import { getWordState, markLessonDone } from '../learning/progressStore.js'

const COLOUR_DELAY = 600

const props = defineProps({
  lesson: { type: Object, required: true },
  minutes: { type: Number, required: true },
})
defineEmits(['done', 'next-lesson'])

const following = getLessonAfter(props.lesson.id)
const words = props.lesson.newWords.map(getWord)
const coloured = ref(false)

onMounted(() => {
  markLessonDone(props.lesson.id)
  setTimeout(() => { coloured.value = true }, COLOUR_DELAY)
})
</script>

<style lang="scss" scoped>
.done-step {
  display: flex;
  flex-direction: column;
  gap: 20px;

  header {
    text-align: center;
  }

  &__cards {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;

    &--many {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  &__actions {
    display: grid;
    gap: 12px;
    margin-top: auto;
  }
}
</style>
