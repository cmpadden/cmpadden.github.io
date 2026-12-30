<script setup lang="ts">
defineProps<{
  title: string;
  to: string;
}>();
</script>

<template>
  <footer class="mt-1.5 flex justify-end">
    <NuxtLink
      :to="to"
      :aria-label="`More ${title}`"
      class="inline-flex min-h-7 items-center gap-1.5 font-mono text-[13px] leading-5 text-stone-700 hover:text-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 dark:text-stone-300 dark:hover:text-amber-300 dark:focus-visible:outline-amber-300"
    >
      more <span aria-hidden="true">→</span>
    </NuxtLink>
  </footer>
</template>
