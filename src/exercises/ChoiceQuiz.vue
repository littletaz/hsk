<template>
  <section class="choice-quiz">
    <header class="choice-quiz__header">
      <h2>{{ title }}</h2>
      <p>{{ hint }}</p>
    </header>

    <SoundButton :playing="playing" @play="slow => say(current.text, { slow, who })" />

    <div class="choice-quiz__reveal" aria-live="polite">
      <template v-if="revealed">
        <p class="choice-quiz__hanzi" lang="zh-Hant">{{ current.text }}</p>
        <p>{{ current.pinyin }}</p>
      </template>
      <p v-else-if="prelude" class="choice-quiz__prelude">
        You: <span lang="zh-Hant">{{ prelude.trad }}</span>
      </p>
    </div>

    <div class="choice-quiz__choices" :class="{ 'choice-quiz__choices--pictures': current.picture }">
      <button
        v-for="choice in choices"
        :key="choice.id"
        class="choice-quiz__choice"
        :class="choiceClass(choice)"
        :disabled="solved || wrongIds.includes(choice.id)"
        type="button"
        @click="answer(choice)"
      >
        <WordPicture v-if="choice.picture" :name="choice.picture" :label="choice.label" />
        <template v-else>{{ choice.label }}</template>
      </button>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import SoundButton from '../components/SoundButton.vue'
import WordPicture from '../components/WordPicture.vue'
import { isAmbiguous } from '../learning/quizItem.js'
import { shuffle } from '../learning/shuffle.js'
import { useSpeech } from './useSpeech.js'

const NEXT_DELAY = 900
// More than four does not fit a small phone, and slows a beginner down.
const MAX_CHOICES = 4

const props = defineProps({
  title: { type: String, required: true },
  hint: { type: String, required: true },
  // { id, text, pinyin, label, senses?, picture? }
  items: { type: Array, required: true },
  // Extra wrong answers. The quiz never asks them.
  distractors: { type: Array, default: () => [] },
  // Who speaks the items: "me" or "them".
  who: { type: String, default: 'me' },
  // The learner's own line. It plays once, then stays on screen as the context.
  prelude: { type: Object, default: null },
})
const emit = defineEmits(['correct', 'miss', 'progress', 'done'])

const { playing, say } = useSpeech()
const queue = ref(shuffle(props.items))
const choices = ref(pickChoices())
const wrongIds = ref([])
const solved = ref(false)
const current = computed(() => queue.value[0])
const revealed = computed(() => solved.value || wrongIds.value.length > 0)
let timer = null



function pickChoices() {
  const right = queue.value[0]
  const picked = [right]
  for (const item of [...shuffle(props.items), ...shuffle(props.distractors)]) {
    if (picked.length === MAX_CHOICES) break
    if (!picked.some(other => other.id === item.id || isAmbiguous(other, item))) picked.push(item)
  }
  return shuffle(picked)
}



function choiceClass(choice) {
  return {
    'choice-quiz__choice--right': solved.value && choice.id === current.value.id,
    'choice-quiz__choice--wrong': wrongIds.value.includes(choice.id),
  }
}



async function start() {
  if (props.prelude && !(await say(props.prelude.trad, { who: 'me' }))) return
  say(current.value.text, { who: props.who })
}



function answer(choice) {
  if (choice.id !== current.value.id) {
    wrongIds.value.push(choice.id)
    emit('miss', current.value.id)
    say(current.value.text, { slow: true, who: props.who })
    return
  }
  solved.value = true
  if (!wrongIds.value.length) emit('correct', choice.id)
  timer = setTimeout(next, NEXT_DELAY)
}



// A missed item comes back at the end of the queue.
function next() {
  const [answered, ...rest] = queue.value
  const remaining = wrongIds.value.length ? [...rest, answered] : rest
  if (!remaining.length) {
    emit('done')
    return
  }
  queue.value = remaining
  emit('progress', props.items.length - remaining.length)
  choices.value = pickChoices()
  wrongIds.value = []
  solved.value = false
  say(current.value.text, { who: props.who })
}



onMounted(start)
onBeforeUnmount(() => clearTimeout(timer))
</script>

<style lang="scss" scoped>
.choice-quiz {
  display: flex;
  flex-direction: column;
  gap: 10px;

  &__header {
    text-align: center;
  }

  &__prelude {
    padding: 8px 16px;
    border: 4px solid var(--ink);
    border-radius: 20px 20px 6px;
    background: #fbdc92;
    text-align: center;

    span {
      font: 900 20px/1.3 var(--hanzi);
    }
  }

  &__reveal {
    min-height: 62px;
    text-align: center;
  }

  &__hanzi {
    font: 900 28px/1.3 var(--hanzi);
  }

  &__choices {
    display: grid;
    gap: 8px;
    margin-top: auto;

    &--pictures {
      grid-template-columns: 1fr 1fr;
    }
  }

  &__choice {
    min-height: 50px;
    padding: 6px 18px;
    border: 4px solid var(--ink);
    border-radius: 18px;
    background: var(--surface);
    color: var(--ink);
    text-align: left;

    &--right {
      background: var(--gold);
    }

    &--wrong {
      opacity: 0.35;
    }
  }

  &__choices--pictures &__choice {
    height: clamp(96px, 20svh, 144px);
  }
}
</style>
