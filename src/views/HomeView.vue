<template>
  <main class="home-view">
    <h1 class="home-view__logo" lang="zh-Hant" aria-label="HSK Wall">字牆</h1>

    <RouterLink v-if="dueCount" class="button" :to="{ name: 'review' }">
      Review {{ dueCount }} {{ dueCount > 1 ? 'words' : 'word' }} · {{ getReviewMinutes(dueCount) }} min
    </RouterLink>

    <article class="home-view__lesson">
      <p class="home-view__situation">
        Lesson {{ getLessonNumber(lesson.id) }} / {{ lessons.length }} · about {{ minutesLeft }} min
      </p>
      <h2>{{ lesson.title }}</h2>
      <p>{{ lesson.goal }}</p>
      <div v-if="words.length" class="home-view__cards">
        <HanziCard v-for="word in words" :key="word.id" :word="word" :state="getWordState(word.id)" />
      </div>
      <RouterLink
        class="button"
        :class="{ 'button--plain': dueCount }"
        :to="{ name: 'lesson', params: { id: lesson.id } }"
      >
        Start the lesson
      </RouterLink>
    </article>

    <nav class="home-view__links">
      <RouterLink class="button button--plain" :to="{ name: 'lessons' }">All lessons</RouterLink>
      <RouterLink class="button button--plain" :to="{ name: 'phrases' }">Phrases</RouterLink>
    </nav>
    <a class="button button--link" href="wall.html">Explore the wall</a>
  </main>
</template>

<script setup>
import HanziCard from '../components/HanziCard.vue'
import { getLessonNumber, getWord, lessons } from '../content/contentStore.js'
import { getCurrentLesson } from '../learning/currentLesson.js'
import { getPace, getReviewMinutes } from '../learning/lessonPace.js'
import { getWordState } from '../learning/progressStore.js'
import { getDueWords } from '../learning/reviewSchedule.js'

const dueCount = getDueWords().length
const lesson = getCurrentLesson()
const { minutesLeft } = getPace(lesson)
const words = lesson.newWords.map(getWord)
</script>

<style lang="scss" scoped>
.home-view {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 16px;
  max-width: 480px;
  min-height: 100svh;
  margin: 0 auto;
  padding: 12px 20px calc(12px + env(safe-area-inset-bottom));

  &__logo {
    font: 900 56px/1 var(--hanzi);
    text-align: center;
  }

  // Small phone with the browser bars visible.
  @media (max-height: 600px) {
    gap: 10px;

    &__logo {
      font-size: 34px;
    }
  }

  &__lesson {
    padding: 14px 18px;
    border: 5px solid var(--ink);
    border-radius: 32px;
    background: var(--surface);

    h2 {
      margin-bottom: 6px;
      font-size: 30px;
      line-height: 1.15;
    }
  }

  &__lesson .button {
    margin-top: 16px;
  }

  &__links {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  &__situation {
    margin-bottom: 4px;
    color: var(--ink-soft);
  }

  &__cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-top: 12px;
  }
}
</style>
