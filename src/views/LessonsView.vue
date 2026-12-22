<template>
  <main class="lessons-view">
    <header class="lessons-view__header">
      <RouterLink class="lessons-view__back" :to="{ name: 'home' }">‹ Today</RouterLink>
      <h1>All lessons</h1>
      <p>{{ doneCount }} / {{ lessons.length }}</p>
    </header>

    <section v-for="group in groups" :key="group.situation">
      <h2 class="lessons-view__situation">
        {{ group.situation }}
        <span>{{ group.lessons.filter(isDone).length }} / {{ group.lessons.length }}</span>
      </h2>
      <ol class="lessons-view__list">
        <li v-for="lesson in group.lessons" :key="lesson.id">
          <RouterLink
            class="lessons-view__lesson"
            :class="{
              'lessons-view__lesson--done': isDone(lesson),
              'lessons-view__lesson--current': lesson === current,
            }"
            :to="{ name: 'lesson', params: { id: lesson.id } }"
          >
            <span class="lessons-view__number">{{ getLessonNumber(lesson.id) }}</span>
            <span class="lessons-view__title">
              {{ lesson.title }}
              <small lang="zh-Hant">{{ lesson.newWords.map(id => getWord(id).trad).join('　') }}</small>
            </span>
            <span v-if="isDone(lesson)" role="img" aria-label="Done">✓</span>
            <span v-else-if="lesson === current">Next</span>
          </RouterLink>
        </li>
      </ol>
    </section>
  </main>
</template>

<script setup>
import { onMounted } from 'vue'
import { getLessonNumber, getWord, lessons } from '../content/contentStore.js'
import { getCurrentLesson } from '../learning/currentLesson.js'
import { getDoneLessonIds } from '../learning/progressStore.js'

const doneIds = getDoneLessonIds()
const isDone = lesson => doneIds.has(lesson.id)
const doneCount = lessons.filter(isDone).length
const current = getCurrentLesson()

const groups = [...new Set(lessons.map(lesson => lesson.situation))].map(situation => ({
  situation,
  lessons: lessons.filter(lesson => lesson.situation === situation),
}))

onMounted(() => {
  document.querySelector('.lessons-view__lesson--current')?.scrollIntoView({ block: 'center' })
})
</script>

<style lang="scss" scoped>
.lessons-view {
  max-width: 480px;
  margin: 0 auto;
  padding: 0 20px calc(24px + env(safe-area-inset-bottom));

  &__header {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
    background: var(--ground);

    h1 {
      font-size: 22px;
    }
  }

  &__back {
    padding: 12px 12px 12px 0;
    color: var(--ink);
  }

  &__situation {
    display: flex;
    justify-content: space-between;
    margin: 20px 0 8px;
    font-size: 19px;

    span {
      font-size: 15px;
      color: var(--ink-soft);
    }
  }

  &__list {
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__lesson {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 60px;
    padding: 8px 14px;
    border: 3px solid var(--ink);
    border-radius: 16px;
    background: var(--surface);
    color: var(--ink);
    text-decoration: none;

    &--done {
      background: #fbdc92;
    }

    &--current {
      background: var(--gold);
    }
  }

  &__number {
    min-width: 24px;
    font-variant-numeric: tabular-nums;
  }

  &__title {
    flex: 1;
    line-height: 1.25;

    small {
      display: block;
      font: 900 15px/1.4 var(--hanzi);
    }
  }
}
</style>
