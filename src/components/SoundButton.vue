<template>
  <div class="sound-button">
    <button
      class="sound-button__main"
      :class="{ 'sound-button__main--playing': playing || needsTap }"
      type="button"
      aria-label="Listen"
      @click="$emit('play', false)"
    >
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path class="sound-button__speaker" d="M8 18h8l12-9v30l-12-9H8z" />
        <path d="M34 17q5 7 0 14M39 11q10 13 0 26" />
      </svg>
    </button>
    <span v-if="needsTap" role="status">Tap to listen</span>
    <button v-else class="sound-button__slow" type="button" @click="$emit('play', true)">Slow</button>
  </div>
</template>

<script setup>
import { needsTap } from '../audio/speech.js'

defineProps({ playing: { type: Boolean, default: false } })
defineEmits(['play'])
</script>

<style lang="scss" scoped>
.sound-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;

  &__main {
    width: 68px;
    height: 68px;
    padding: 12px;
    border: 4px solid var(--ink);
    border-radius: 24px;
    background: var(--gold);

    &--playing {
      animation: sound-pulse 700ms ease-in-out infinite alternate;
    }
  }

  &__slow {
    min-width: 72px;
    min-height: 48px;
    border: 3px solid var(--ink);
    border-radius: 16px;
    background: var(--surface);
    font-size: 16px;
  }

  svg {
    display: block;
    fill: none;
    stroke: var(--ink);
    stroke-width: 4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &__speaker {
    fill: var(--ink);
  }
}

@keyframes sound-pulse {
  to {
    transform: scale(1.07) rotate(-2deg);
  }
}
</style>
