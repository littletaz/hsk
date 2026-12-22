<template>
  <button class="hanzi-writing" type="button" :aria-label="`Replay the writing of ${text}`" @click="play">
    <span v-for="(character, index) in characters" :key="index" ref="boxes" class="hanzi-writing__box" :style="{ width: `${boxSize}px`, height: `${boxSize}px` }"></span>
  </button>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import HanziWriter from 'hanzi-writer'
import { loadStrokes } from '../content/characterStrokes.js'

const BOX_SIZE = 144
// The narrowest supported screen leaves this width for all the characters.
const MAX_WIDTH = 330

const props = defineProps({ text: { type: String, required: true } })
const emit = defineEmits(['written'])

const characters = [...props.text]
const boxSize = Math.min(BOX_SIZE, Math.floor(MAX_WIDTH / characters.length))
const boxes = ref([])
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
let writers = []
let run = 0



async function play() {
  const current = ++run
  writers.forEach(writer => writer.hideCharacter({ duration: 0 }))
  for (const writer of writers) {
    await (reducedMotion ? writer.showCharacter({ duration: 0 }) : writer.animateCharacter())
    if (current !== run) return
  }
  emit('written')
}



function skip() {
  run += 1
  writers.forEach(writer => writer.showCharacter({ duration: 0 }))
  emit('written')
}



onMounted(() => {
  writers = characters.map((character, index) => HanziWriter.create(boxes.value[index], character, {
    width: boxSize,
    height: boxSize,
    padding: 8,
    showCharacter: false,
    strokeColor: '#1c1712',
    outlineColor: '#e3ddd2',
    strokeAnimationSpeed: 1.4,
    delayBetweenStrokes: 180,
    charDataLoader: (char, onLoad, onError) => { loadStrokes(char).then(onLoad, onError) },
  }))
  play()
})

onBeforeUnmount(() => { run += 1 })

defineExpose({ skip })
</script>

<style lang="scss" scoped>
.hanzi-writing {
  display: flex;
  justify-content: center;
  padding: 0;
  border: 0;
  background: none;
}
</style>
