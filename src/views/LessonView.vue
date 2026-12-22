<template>
  <main v-if="lesson" class="lesson-view">
    <div class="lesson-view__bar">
      <RouterLink class="lesson-view__close" :to="{ name: 'home' }" aria-label="Leave the lesson">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
      </RouterLink>
      <progress
        class="lesson-view__progress"
        :value="pace.done"
        :max="pace.total"
        aria-label="Lesson progress"
      />
      <p class="lesson-view__count">
        {{ Math.min(pace.done + 1, pace.total) }} / {{ pace.total }}
        <span v-if="pace.minutesLeft">{{ pace.minutesLeft }} min left</span>
      </p>
    </div>

    <p v-if="voiceMissing" class="lesson-view__notice">
      This device has no Chinese voice. Add one in the system settings to hear the lesson.
    </p>

    <component
      :is="STEPS[step.type]"
      :key="index"
      class="lesson-view__step"
      :lesson="lesson"
      :step="step"
      v-bind="step.type === 'done' ? { minutes: minutesSpent } : {}"
      @progress="units => { unitsDone = units }"
      @done="next"
      @next-lesson="openNextLesson"
    />
  </main>
</template>

<script setup>
import { computed, defineAsyncComponent, ref } from 'vue'
import { useRouter } from 'vue-router'
import { canSpeak } from '../audio/speech.js'
import { getLesson, getLessonAfter } from '../content/contentStore.js'
import { getPace } from '../learning/lessonPace.js'

// To add an exercise: create the component, then name it here.
const STEPS = {
  scene: defineAsyncComponent(() => import('../exercises/SceneStep.vue')),
  sounds: defineAsyncComponent(() => import('../exercises/SoundsStep.vue')),
  tell: defineAsyncComponent(() => import('../exercises/TellStep.vue')),
  words: defineAsyncComponent(() => import('../exercises/WordsStep.vue')),
  listen: defineAsyncComponent(() => import('../exercises/ListenStep.vue')),
  replies: defineAsyncComponent(() => import('../exercises/RepliesStep.vue')),
  roleplay: defineAsyncComponent(() => import('../exercises/RoleplayStep.vue')),
  casual: defineAsyncComponent(() => import('../exercises/CasualStep.vue')),
  done: defineAsyncComponent(() => import('../exercises/DoneStep.vue')),
}

const props = defineProps({ id: { type: String, required: true } })

const router = useRouter()
const lesson = getLesson(props.id)
const index = ref(0)
const step = computed(() => lesson.steps[index.value])
const unitsDone = ref(0)
const pace = computed(() => getPace(lesson, index.value, unitsDone.value))
const startedAt = Date.now()
const minutesSpent = ref(0)
const voiceMissing = ref(false)

if (!lesson) router.replace({ name: 'home' })
canSpeak().then(found => { voiceMissing.value = !found })



function openNextLesson() {
  router.push({ name: 'lesson', params: { id: getLessonAfter(lesson.id).id } })
}



function next() {
  if (index.value === lesson.steps.length - 1) {
    router.push({ name: 'home' })
    return
  }
  index.value += 1
  unitsDone.value = 0
  minutesSpent.value = Math.max(1, Math.round((Date.now() - startedAt) / 60000))
  window.scrollTo(0, 0)
}
</script>

<style lang="scss" scoped>
.lesson-view {
  display: flex;
  flex-direction: column;
  max-width: 480px;
  // svh is the height with the browser bars visible, so nothing hides behind them.
  height: 100svh;
  margin: 0 auto;
  padding: 6px 20px calc(12px + env(safe-area-inset-bottom));

  &__bar {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 6px;
  }

  &__close {
    flex: none;
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    margin-left: -12px;

    svg {
      width: 26px;
      fill: none;
      stroke: var(--ink);
      stroke-width: 4;
      stroke-linecap: round;
    }
  }

  &__progress {
    flex: 1;
    height: 16px;
    overflow: hidden;
    border: 3px solid var(--ink);
    border-radius: 8px;
    background: var(--surface);
    appearance: none;

    &::-webkit-progress-bar {
      background: var(--surface);
    }

    &::-webkit-progress-value {
      background: var(--gold);
      transition: width 300ms ease;
    }

    &::-moz-progress-bar {
      background: var(--gold);
    }
  }

  &__count {
    text-align: right;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;

    span {
      display: block;
      font-size: 13px;
      color: var(--ink-soft);
    }
  }

  &__notice {
    margin-bottom: 16px;
    padding: 12px 16px;
    border-radius: 14px;
    background: var(--muted);
    font-size: 15px;
  }

  // Scrolls only as a last resort: very small screen or enlarged text.
  &__step {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    margin: 0 -8px;
    padding: 4px 8px;
  }
}
</style>
