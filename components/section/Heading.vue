<script setup lang="ts">
defineProps<{
  title: string;
  id: string;
  standalone?: boolean;
}>();
</script>

<template>
  <header class="border-b border-stone-400/60 pb-2 dark:border-stone-500/60">
    <component
      :is="standalone ? 'h1' : 'h2'"
      :id="id"
      class="text-foreground font-mono text-lg font-semibold"
    >
      <template v-if="standalone">{{ title }}</template>
      <a v-else :href="`#${id}`">{{ title }}</a>
    </component>
  </header>
</template>
