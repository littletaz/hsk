<template>
  <section :key="word.id" class="words-step">
    <div class="words-step__picture" :class="{ 'words-step__picture--small': writing }">
      <WordPicture v-if="word.picture" :name="word.picture" :label="word.senses[0]" />
      <span v-else class="words-step__emoji" aria-hidden="true">{{ word.emoji }}</span>
    </div>
    <p v-if="!written" class="words-step__meaning">{{ word.senses[0] }}</p>

    <HanziWriting v-if="writing" ref="hanzi" :text="word.trad" @written="onWritten" />
    <SoundButton v-else :playing="playing" @play="slow => say(word.trad, { slow })" />

    <div v-if="written" class="words-step__details">
      <p class="words-step__pinyin">{{ word.pinyin }}</p>
      <p>{{ word.senses.join(', ') }}</p>
      <p v-if="word.simp !== word.trad" class="words-step__simplified">Simplified: {{ word.simp }}</p>
      <PhraseText
        class="words-step__phrase"
        :phrase="phrase"
        :focus="word.trad"
        @play="say(phrase.trad)"
      />
    </div>

    <div class="words-step__actions">
      <button
        v-if="!writing"
        class="button"
        type="button"
        @click="writing = true"
      >
        See how it's written
      </button>
      <button
        v-else-if="!written"
        class="button button--plain"
        type="button"
        @click="hanzi.skip()"
      >
        Skip
      </button>
      <button v-else class="button" type="button" @click="next">Next</button>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import HanziWriting from '../components/HanziWriting.vue'
import PhraseText from '../components/PhraseText.vue'
import SoundButton from '../components/SoundButton.vue'
import WordPicture from '../components/WordPicture.vue'
import { getPhrase, getWord } from '../content/contentStore.js'
import { useSpeech } from './useSpeech.js'

const props = defineProps({ lesson: { type: Object, required: true } })
const emit = defineEmits(['progress', 'done'])

const { playing, say } = useSpeech()
const words = props.lesson.newWords.map(getWord)
const index = ref(0)
const writing = ref(false)
const written = ref(false)
const hanzi = ref(null)
const word = computed(() => words[index.value])
const phrase = computed(() => getPhrase(word.value.phrase))



function onWritten() {
  written.value = true
  say(word.value.trad)
}



function next() {
  if (index.value === words.length - 1) {
    emit('done')
    return
  }
  index.value += 1
  emit('progress', index.value)
  writing.value = false
  written.value = false
  say(word.value.trad)
}



onMounted(() => say(word.value.trad))
</script>

<style lang="scss" scoped>
.words-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;

  &__picture {
    width: 120px;
    height: 120px;
    transition: width 200ms ease, height 200ms ease;

    &--small {
      width: 56px;
      height: 56px;
    }
  }

  &__emoji {
    display: grid;
    place-items: center;
    height: 100%;
    font-size: 84px;
    line-height: 1;
  }

  &__picture--small &__emoji {
    font-size: 44px;
  }

  &__meaning {
    font-size: 22px;
  }

  &__pinyin {
    font-size: 24px;
  }

  &__simplified {
    color: var(--ink-soft);
  }

  &__phrase {
    margin-top: 4px;
  }

  &__actions {
    width: 100%;
    margin-top: auto;
  }
}
</style>
