<template>
  <ul class="phrase-list">
    <li v-for="phrase in phrases" :key="phrase.id">
      <button class="phrase-list__item" type="button" @click="$emit('open', phrase)">
        <span>{{ phrase.en }}</span>
        <span class="phrase-list__hanzi" lang="zh-Hant">{{ phrase.trad }}</span>
      </button>
    </li>
  </ul>
</template>

<script setup>
defineProps({ phrases: { type: Array, required: true } })
defineEmits(['open'])
</script>

<style lang="scss" scoped>
.phrase-list {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;

  &__item {
    display: grid;
    width: 100%;
    min-height: 60px;
    padding: 8px 14px;
    border: 3px solid var(--ink);
    border-radius: 16px;
    background: var(--surface);
    text-align: left;
    line-height: 1.3;
  }

  &__hanzi {
    font: 900 17px/1.4 var(--hanzi);
    color: var(--ink-soft);
  }
}
</style>
