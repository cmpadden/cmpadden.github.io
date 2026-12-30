<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    src: string;
    alt: string;
    loading?: "eager" | "lazy";
  }>(),
  { loading: "lazy" },
);

const generatedBase = computed(() =>
  props.src.startsWith("/images/previews/")
    ? props.src
        .replace("/images/previews/", "/images/generated/")
        .replace(/\.[^.]+$/, "")
    : undefined,
);
const srcset = computed(() =>
  generatedBase.value
    ? [320, 640, 960]
        .map((width) => `${generatedBase.value}-${width}.webp ${width}w`)
        .join(", ")
    : undefined,
);
</script>

<template>
  <div class="size-14 shrink-0 overflow-hidden sm:size-16">
    <img
      class="size-full object-cover grayscale group-hover:grayscale-0 group-focus-visible:grayscale-0"
      :src="generatedBase ? `${generatedBase}-320.webp` : props.src"
      :srcset="srcset"
      sizes="(min-width: 640px) 64px, 56px"
      :alt="props.alt"
      :loading="props.loading"
      :fetchpriority="props.loading === 'eager' ? 'high' : 'auto'"
      width="960"
      height="960"
      decoding="async"
    />
  </div>
</template>
