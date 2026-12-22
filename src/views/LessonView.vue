<template>
  <LessonFrame v-if="lesson" :done="pace.done" :total="pace.total" :minutes-left="pace.minutesLeft">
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
  </LessonFrame>
</template>

<script setup>
import { computed, defineAsyncComponent, ref } from 'vue'
import { useRouter } from 'vue-router'
import LessonFrame from '../components/LessonFrame.vue'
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
