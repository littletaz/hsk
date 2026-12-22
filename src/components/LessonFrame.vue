<template>
  <main class="lesson-frame">
    <div class="lesson-frame__bar">
      <RouterLink class="lesson-frame__close" :to="{ name: 'home' }" aria-label="Leave">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
      </RouterLink>
      <progress class="lesson-frame__progress" :value="done" :max="total" aria-label="Progress" />
      <p class="lesson-frame__count">
        {{ Math.min(done + 1, total) }} / {{ total }}
        <span v-if="minutesLeft">{{ minutesLeft }} min left</span>
      </p>
    </div>
    <slot />
  </main>
</template>

<script setup>
defineProps({
  done: { type: Number, required: true },
  total: { type: Number, required: true },
  minutesLeft: { type: Number, default: 0 },
})
</script>

<style lang="scss" scoped>
.lesson-frame {
  display: flex;
  flex-direction: column;
  max-width: 480px;
  // svh is the height with the browser bars visible, so nothing hides behind them.
  height: 100svh;
  margin: 0 auto;
  padding: 6px 20px calc(12px + env(safe-area-inset-bottom));

  &__bar {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 6px;
  }

  &__close {
    flex: none;
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    margin-left: -12px;

    svg {
      width: 26px;
      fill: none;
      stroke: var(--ink);
      stroke-width: 4;
      stroke-linecap: round;
    }
  }

  &__progress {
    flex: 1;
    height: 16px;
    overflow: hidden;
    border: 3px solid var(--ink);
    border-radius: 8px;
    background: var(--surface);
    appearance: none;

    &::-webkit-progress-bar {
      background: var(--surface);
    }

    &::-webkit-progress-value {
      background: var(--gold);
      transition: width 300ms ease;
    }

    &::-moz-progress-bar {
      background: var(--gold);
    }
  }

  &__count {
    text-align: right;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;

    span {
      display: block;
      font-size: 13px;
      color: var(--ink-soft);
    }
  }
}
</style>
