<template>
  <div class="hanzi-card" :class="`hanzi-card--${state}`">
    <div class="hanzi-card__fill"></div>
    <span class="hanzi-card__text" lang="zh-Hant" :data-text="word.trad" :style="{ fontSize: `${fontSize}cqw` }">{{ word.trad }}</span>
    <img class="hanzi-card__border" src="/assets/card-border.png" alt="">
  </div>
</template>

<script setup>
import { computed } from 'vue'

const FONT_SIZE = 24
const TEXT_WIDTH = 74

const props = defineProps({
  word: { type: Object, required: true },
  // new: grey. learning: pale. known: full colour.
  state: { type: String, default: 'new' },
})

const fontSize = computed(() => Math.min(FONT_SIZE, TEXT_WIDTH / props.word.trad.length))
</script>

<style lang="scss" scoped>
.hanzi-card {
  position: relative;
  display: grid;
  place-items: center;
  aspect-ratio: 300 / 180;
  container-type: inline-size;

  &__fill {
    position: absolute;
    inset: 0;
    background: var(--muted);
    mask: url('/assets/card-mask.png') center / 100% 100% luminance;
    transition: background-color 500ms ease;
  }

  &__text {
    position: relative;
    font: 900 1em/1 var(--hanzi);
    color: rgb(28 23 18 / 0.5);
  }

  &__border {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    transform: rotate(-1.5deg);
    transition: opacity 500ms ease;
  }

  &--learning &__fill {
    background: #fbdc92;
  }

  &--known &__fill {
    background:
      radial-gradient(circle at 10% 90%, #ff6000, transparent 60%),
      radial-gradient(circle at 90% 10%, #ffda00, transparent 60%),
      #ffb200;
  }

  &--learning &__border,
  &--known &__border {
    opacity: 1;
  }

  &--learning &__text {
    color: var(--ink);
  }

  &--known &__text {
    color: #fff;
    paint-order: stroke fill;
    -webkit-text-stroke: 5cqw var(--ink);
  }
}
</style>
