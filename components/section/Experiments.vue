<script setup>
import { experimentLinks } from "../../data/experiments.mjs";

const props = defineProps({
  limit: {
    type: Number,
    default: null,
  },
  tightTop: {
    type: Boolean,
    default: false,
  },
  homepage: Boolean,
});

const visibleLinks = computed(() =>
  experimentLinks.filter(
    (link) => !link.hidden && !(props.homepage && link.hideOnHome),
  ),
);

const filtered_links = computed(() => {
  if (props.limit === null || props.limit <= 0) {
    return visibleLinks.value;
  } else {
    return visibleLinks.value.slice(0, props.limit);
  }
});
</script>

<template>
  <section
    class="text-foreground container"
    :class="[
      props.tightTop ? 'pt-3' : 'pt-9',
      props.homepage ? 'pb-6' : 'pb-9',
    ]"
  >
    <ul
      role="list"
      class="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <li v-for="(link, index) in filtered_links" :key="link.title">
        <NuxtLink
          :to="link.link"
          :prefetch-on="{ visibility: false, interaction: true }"
          class="group flex h-full items-start gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 dark:focus-visible:outline-amber-300"
        >
          <ExperimentCoverImage
            :src="link.img || '/images/placeholder.png'"
            alt=""
            :loading="index === 0 ? 'eager' : 'lazy'"
          />
          <div class="min-w-0 space-y-0.5 self-center wrap-anywhere">
            <h3
              class="font-mono text-sm font-semibold group-hover:underline group-focus-visible:underline"
            >
              {{ link.title }}
            </h3>
            <p
              class="line-clamp-2 max-w-prose text-sm text-stone-600 dark:text-stone-400"
            >
              {{ link.description }}
            </p>
          </div>
        </NuxtLink>
      </li>
    </ul>
    <SectionIndexLink v-if="homepage" title="Experiments" to="/experiments/" />
  </section>
</template>
