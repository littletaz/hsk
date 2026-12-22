<template>
  <svg class="word-picture" viewBox="0 0 120 120" role="img" :aria-label="label">
    <template v-if="name === 'tea'">
      <path class="word-picture__line" d="M44 14q-7 8 0 16t0 14M64 14q-7 8 0 16t0 14" />
      <path class="word-picture__tea" d="M22 54h66v24a26 26 0 0 1-26 26H48a26 26 0 0 1-26-26z" />
      <path class="word-picture__line" d="M88 62h6a12 12 0 0 1 0 24h-7" />
    </template>

    <template v-else-if="name === 'half'">
      <path class="word-picture__tea word-picture__tea--flat" d="M32 60h56l-6 46H38z" />
      <path class="word-picture__line" d="M26 14h68l-12 92H38z" />
    </template>

    <template v-else-if="name === 'few'">
      <path class="word-picture__line" d="M26 14h68l-12 92H38z" />
      <rect
        class="word-picture__ice"
        x="46"
        y="74"
        width="24"
        height="24"
        rx="5"
        transform="rotate(-12 58 86)"
      />
    </template>

    <template v-else-if="name === 'want'">
      <path
        class="word-picture__bubble"
        d="M20 14h80a10 10 0 0 1 10 10v54a10 10 0 0 1-10 10H56l-20 20V88H20a10 10 0 0 1-10-10V24a10 10 0 0 1 10-10z"
      />
      <path class="word-picture__heart" d="M60 74C28 52 42 28 60 42c18-14 32 10 0 32z" />
    </template>
  </svg>
</template>

<script setup>
defineProps({
  name: { type: String, required: true },
  label: { type: String, default: '' },
})
</script>

<style lang="scss" scoped>
.word-picture {
  display: block;
  width: 100%;
  height: 100%;

  path,
  rect {
    fill: none;
    stroke: var(--ink);
    stroke-width: 6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &__tea.word-picture__tea {
    fill: var(--gold);

    &--flat {
      stroke: none;
    }
  }

  &__ice.word-picture__ice {
    fill: #bfe0e4;
  }

  &__bubble.word-picture__bubble {
    fill: #fff;
  }

  &__heart.word-picture__heart {
    fill: var(--orange);
  }
}
</style>
