<template>
  <LessonFrame :done="unitsDone" :total="words.length * 2">
    <ChoiceQuiz
      v-if="phase === 'listen'"
      class="review-view__step"
      title="What do you hear?"
      hint="Words from your past lessons."
      :items="words.map(toItem)"
      :distractors="distractors"
      @miss="id => missed.add(id)"
      @progress="units => { unitsDone = units }"
      @done="startRecall"
    />
    <RecallStep
      v-else-if="phase === 'recall'"
      class="review-view__step"
      :words="words"
      @answer="saveAnswer"
      @progress="units => { unitsDone = words.length + units }"
      @skip="skipRecall"
      @done="finish"
    />
    <section v-else class="review-view__step review-view__end">
      <header>
        <h2>Review done</h2>
        <p>{{ successCount }} of {{ words.length }} right the first time.</p>
        <p v-if="successCount < words.length">The others come back tomorrow.</p>
      </header>
      <div class="review-view__cards">
        <HanziCard v-for="word in words" :key="word.id" :word="word" :state="getWordState(word.id)" />
      </div>
      <div class="review-view__actions">
        <RouterLink class="button" :to="{ name: 'lesson', params: { id: lesson.id } }">
          Next: {{ lesson.title }}
        </RouterLink>
        <RouterLink class="button button--link" :to="{ name: 'home' }">Finish for today</RouterLink>
      </div>
    </section>
  </LessonFrame>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import HanziCard from '../components/HanziCard.vue'
import LessonFrame from '../components/LessonFrame.vue'
import { getWord } from '../content/contentStore.js'
import ChoiceQuiz from '../exercises/ChoiceQuiz.vue'
import RecallStep from '../exercises/RecallStep.vue'
import { getCurrentLesson } from '../learning/currentLesson.js'
import { getWordState } from '../learning/progressStore.js'
import { toQuizItem } from '../learning/quizItem.js'
import { getDueWords, getLearnedWordIds, recordReview } from '../learning/reviewSchedule.js'

// Only four words have a drawing: beside plain labels, it would give the answer away.
const toItem = word => ({ ...toQuizItem(word), picture: undefined })

const words = getDueWords()
const lesson = getCurrentLesson()
const distractors = getLearnedWordIds()
  .filter(id => !words.some(word => word.id === id))
  .map(id => toItem(getWord(id)))
const phase = ref('listen')
const unitsDone = ref(0)
const missed = new Set()
const results = ref({})
const successCount = computed(() => Object.values(results.value).filter(Boolean).length)

if (!words.length) useRouter().replace({ name: 'home' })



// A word counts as right when the learner both understood it and said it.
function saveAnswer(wordId, success) {
  const right = success && !missed.has(wordId)
  results.value[wordId] = right
  recordReview(wordId, right)
}



function startRecall() {
  unitsDone.value = words.length
  phase.value = 'recall'
}



// Without speaking, the listening alone decides for the words that are left.
function skipRecall() {
  words.filter(({ id }) => !(id in results.value)).forEach(({ id }) => saveAnswer(id, true))
  finish()
}



function finish() {
  unitsDone.value = words.length * 2
  phase.value = 'done'
}
</script>

<style lang="scss" scoped>
.review-view {
  &__step {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    margin: 0 -8px;
    padding: 4px 8px;
  }

  &__end {
    display: flex;
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }

  &__cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
  }

  &__actions {
    margin-top: auto;
  }
}
</style>
