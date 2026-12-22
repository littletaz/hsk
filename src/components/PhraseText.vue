<template>
  <component
    :is="onPlay ? 'button' : 'div'"
    class="phrase-text"
    :class="{ 'phrase-text--playable': onPlay }"
    :type="onPlay ? 'button' : undefined"
    @click="onPlay?.()"
  >
    <p class="phrase-text__pinyin">
      <svg v-if="onPlay" viewBox="0 0 48 48" role="img" aria-label="Listen">
        <path d="M8 18h8l12-9v30l-12-9H8z" />
        <path d="M35 16q6 8 0 16" />
      </svg>
      {{ phrase.pinyin }}
    </p>
    <p class="phrase-text__hanzi" lang="zh-Hant">
      <span
        v-for="(part, index) in parts"
        :key="index"
        :class="{ 'phrase-text__focus': part === focus }"
      >
        {{ part }}
      </span>
    </p>
    <p class="phrase-text__meaning">{{ phrase.en }}</p>
  </component>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  phrase: { type: Object, required: true },
  focus: { type: String, default: '' },
  // With a @play listener, the whole phrase is a button.
  onPlay: { type: Function, default: null },
})

const parts = computed(() => {
  if (!props.focus) return [props.phrase.trad]
  return props.phrase.trad.split(new RegExp(`(${props.focus})`)).filter(Boolean)
})
</script>

<style lang="scss" scoped>
.phrase-text {
  text-align: center;

  &--playable {
    width: 100%;
    padding: 0;
    border: 0;
    background: none;
  }

  svg {
    width: 20px;
    vertical-align: -4px;
    fill: var(--ink);
    stroke: var(--ink);
    stroke-width: 4;

    path + path {
      fill: none;
    }
  }

  &__pinyin,
  &__meaning {
    color: var(--ink-soft);
  }

  &__hanzi {
    margin: 2px 0 4px;
    font: 900 26px/1.3 var(--hanzi);
  }

  &__focus {
    padding: 0 4px;
    border-radius: 8px;
    background: var(--gold);
  }
}
</style>
