<template>
  <section class="roleplay-step">
    <h2>Your turn: say it out loud</h2>

    <div v-if="turn.heard" class="roleplay-step__line roleplay-step__line--them">
      <PhraseText v-if="heardVisible" :phrase="turn.heard" />
      <SoundButton :playing="playing" @play="slow => say(turn.heard.trad, { slow, who: 'them' })" />
      <button v-if="!heardVisible" class="button button--link" type="button" @click="heardVisible = true">
        Show the text
      </button>
    </div>

    <div class="roleplay-step__line roleplay-step__line--me" aria-live="polite">
      <PhraseText v-if="checked" :phrase="turn.mine" @play="sayMine" />
      <p v-else class="roleplay-step__cue">{{ turn.mine.en }}</p>
    </div>

    <div class="roleplay-step__actions">
      <button v-if="!checked" class="button" type="button" @click="check">Check</button>
      <div v-else class="roleplay-step__choices">
        <button class="button button--plain" type="button" @click="checked = false">Try again</button>
        <button class="button" type="button" @click="gotIt">I had it right</button>
      </div>
      <button v-if="!checked" class="button button--link" type="button" @click="$emit('done')">
        I can't speak right now
      </button>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import PhraseText from '../components/PhraseText.vue'
import SoundButton from '../components/SoundButton.vue'
import { getPhrase } from '../content/contentStore.js'
import { markWord, SKILLS } from '../learning/progressStore.js'
import { useSpeech } from './useSpeech.js'

const props = defineProps({ lesson: { type: Object, required: true } })
const emit = defineEmits(['progress', 'done'])

const { playing, say } = useSpeech()
const { dialogue } = props.lesson

// One turn is a line to say, with the partner's line just before it when there is one.
const turns = dialogue.flatMap((line, i) => {
  if (line.who !== 'me') return []
  const before = dialogue[i - 1]
  return { mine: getPhrase(line.phrase), heard: before?.who === 'them' ? getPhrase(before.phrase) : null }
})
const index = ref(0)
const checked = ref(false)
const heardVisible = ref(false)
const turn = computed(() => turns[index.value])



const sayMine = () => say(turn.value.mine.trad, { who: 'me' })



function startTurn() {
  checked.value = false
  heardVisible.value = false
  if (turn.value.heard) say(turn.value.heard.trad, { who: 'them' })
}



function check() {
  checked.value = true
  sayMine()
}



function gotIt() {
  turn.value.mine.words
    .filter(id => props.lesson.newWords.includes(id))
    .forEach(id => markWord(id, SKILLS.say))
  next()
}



function next() {
  if (index.value === turns.length - 1) {
    emit('done')
    return
  }
  index.value += 1
  emit('progress', index.value)
  startTurn()
}



onMounted(startTurn)
</script>

<style lang="scss" scoped>
.roleplay-step {
  display: flex;
  flex-direction: column;
  gap: 8px;

  h2 {
    text-align: center;
  }

  &__line {
    padding: 8px 12px;
    border: 4px solid var(--ink);
    border-radius: 28px 28px 28px 6px;
    background: var(--surface);
    text-align: center;

    &--me {
      border-radius: 28px 28px 6px;
      background: #fbdc92;
    }
  }

  &__cue {
    font-size: 24px;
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

  &__actions {
    margin-top: auto;
  }
}
</style>
