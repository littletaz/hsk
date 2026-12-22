<template>
  <section class="scene-step">
    <header>
      <h2>{{ step.recall ? 'Same scene, no help' : lesson.title }}</h2>
      <p v-if="step.recall">{{ finished ? 'Tap a line to check it.' : 'What do you catch now?' }}</p>
      <p v-else-if="answer" aria-live="polite">
        {{ answer === speaker ? 'Yes!' : 'Not quite.' }} {{ speakers[speaker] }} said it.
      </p>
      <template v-else>
        <p>{{ lesson.setting }}</p>
        <p class="scene-step__mission">{{ step.mission.text }}</p>
      </template>
    </header>

    <ol class="scene-step__lines">
      <li
        v-for="(line, index) in lines"
        :key="index"
        class="scene-step__item"
        :class="`scene-step__item--${line.who}`"
      >
        <button
          class="scene-step__line"
          :class="{
            'scene-step__line--active': index === active,
            'scene-step__line--waiting': index > active && !heard.has(index),
          }"
          type="button"
          :disabled="!finished || active >= 0 || (!step.recall && !answer)"
          :aria-label="step.recall && index !== open ? 'Check this line' : undefined"
          @click="check(index)"
        >
          <span v-if="index === open" class="scene-step__pinyin">{{ line.phrase.pinyin }}</span>
          <span v-if="index === open || answer" class="scene-step__meaning">
            {{ line.phrase.en }}
          </span>
          <span v-else class="scene-step__wave"><i v-for="bar in 7" :key="bar"></i></span>
        </button>
      </li>
    </ol>

    <div class="scene-step__actions">
      <div v-if="finished && !step.recall && !answer" class="scene-step__choices">
        <button
          v-for="(label, who) in speakers"
          :key="who"
          class="button button--plain"
          type="button"
          @click="reply(who)"
        >
          {{ label }}
        </button>
      </div>
      <div v-else-if="finished" class="scene-step__choices">
        <button class="button button--plain" type="button" :disabled="active >= 0" @click="play">
          Listen again
        </button>
        <button class="button" type="button" @click="$emit('done')">
          {{ step.recall ? 'Continue' : 'Learn the words' }}
        </button>
      </div>
      <button v-else class="button" type="button" :disabled="active >= 0" @click="play">
        {{ active >= 0 ? 'Listening…' : 'Listen to the scene' }}
      </button>
    </div>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { getPhrase } from '../content/contentStore.js'
import { useSpeech } from './useSpeech.js'


const props = defineProps({
  lesson: { type: Object, required: true },
  // mission: { word, text } gives the first listening one goal: who says this word?
  // recall: true hides the text. The learner checks a line after they hear it.
  step: { type: Object, required: true },
})
defineEmits(['done'])

const speakers = { them: props.lesson.partner, me: 'You' }
const { say, sayDialogue } = useSpeech()
const lines = props.lesson.dialogue.map(({ who, phrase }) => ({ who, phrase: getPhrase(phrase) }))
const active = ref(-1)
const finished = ref(false)
const heard = reactive(new Set())
const answer = ref('')
const missionIndex = lines.findIndex(line => line.phrase.words.includes(props.step.mission?.word))
const speaker = lines[missionIndex]?.who
// Only one line shows its details, so there is little to read and the dialogue fits the screen.
const open = ref(-1)



async function play() {
  open.value = -1
  const completed = await sayDialogue(lines, {
    onStart: index => { active.value = index },
    onEnd: index => { heard.add(index) },
  })
  active.value = -1
  if (!completed) return
  finished.value = true
}



// The text comes after the answer: the ear works before the eye.
function reply(who) {
  answer.value = who
  check(missionIndex)
}



function check(index) {
  open.value = index
  const { who, phrase } = lines[index]
  say(phrase.trad, { who })
}
</script>

<style lang="scss" scoped>
.scene-step {
  display: flex;
  flex-direction: column;
  gap: 8px;

  header {
    text-align: center;
  }

  &__mission {
    font-size: 19px;
  }

  &__lines {
    display: grid;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__item {
    display: flex;

    &--me {
      justify-content: flex-end;
    }
  }

  &__line {
    display: grid;
    padding: 4px 14px;
    border: 4px solid var(--ink);
    border-radius: 22px 22px 22px 4px;
    background: var(--surface);
    color: var(--ink);
    text-align: left;
    transition: transform 160ms ease;

    &--active {
      transform: scale(1.04) rotate(-1deg);
    }

    &--waiting {
      opacity: 0.35;
    }
  }

  &__item--me &__line {
    border-radius: 22px 22px 4px;
    background: #fbdc92;
  }

  &__meaning {
    font-size: 15px;
    color: var(--ink-soft);
  }

  &__wave {
    display: flex;
    align-items: center;
    gap: 5px;
    height: 21px;

    i {
      width: 6px;
      height: 40%;
      border-radius: 3px;
      background: var(--ink);

      &:nth-child(3n + 2) {
        height: 90%;
      }

      &:nth-child(3n) {
        height: 60%;
      }
    }
  }

  &__line--active &__wave i {
    animation: scene-wave 320ms ease-in-out infinite alternate;

    &:nth-child(even) {
      animation-delay: -160ms;
    }
  }

  &__choices {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;

    .button {
      padding: 8px;
      font-size: 17px;
    }
  }

  // Stays visible when the text makes the dialogue taller than the screen.
  &__actions {
    position: sticky;
    bottom: 0;
    margin-top: auto;
    padding-top: 6px;
    background: var(--ground);
  }
}

@keyframes scene-wave {
  to {
    transform: scaleY(0.4);
  }
}
</style>
