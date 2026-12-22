<template>
  <section class="sounds-step">
    <header>
      <h2>{{ step.title }}</h2>
      <p>{{ step.text }}</p>
    </header>
    <ul class="sounds-step__items">
      <li v-for="item in step.items" :key="item.trad">
        <button
          class="sounds-step__item"
          :class="{ 'sounds-step__item--heard': heard.has(item.trad) }"
          type="button"
          @click="play(item)"
        >
          <span class="sounds-step__hanzi" lang="zh-Hant">{{ item.trad }}</span>
          <span>
            <strong>{{ item.pinyin }}</strong>
            <small>{{ item.label }}</small>
          </span>
        </button>
      </li>
    </ul>
    <button
      class="button sounds-step__button"
      type="button"
      :disabled="heard.size < step.items.length"
      @click="$emit('done')"
    >
      {{ heard.size < step.items.length ? 'Tap each one, repeat it out loud' : 'Continue' }}
    </button>
  </section>
</template>

<script setup>
import { reactive } from 'vue'
import { useSpeech } from './useSpeech.js'

defineProps({ step: { type: Object, required: true } })
defineEmits(['done'])

const { say } = useSpeech()
const heard = reactive(new Set())



function play(item) {
  heard.add(item.trad)
  say(item.trad)
}
</script>

<style lang="scss" scoped>
.sounds-step {
  display: flex;
  flex-direction: column;
  gap: 8px;

  header {
    text-align: center;
  }

  &__items {
    display: grid;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__item {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 3px 12px;
    border: 4px solid var(--ink);
    border-radius: 18px;
    background: var(--surface);
    text-align: left;

    &--heard {
      background: #fbdc92;
    }

    strong,
    small {
      display: block;
    }

    strong {
      font-size: 20px;
    }

    small {
      font-size: 14px;
      line-height: 1.25;
    }
  }

  &__hanzi {
    min-width: 72px;
    font: 900 28px/1.2 var(--hanzi);
    text-align: center;
  }

  &__button {
    margin-top: auto;

    &:disabled {
      opacity: 0.5;
    }
  }
}
</style>
