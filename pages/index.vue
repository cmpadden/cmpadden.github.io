<script setup lang="ts">
import type { BlogArticleSummary } from "../shared/types/article";

const { data: articles } = await useFetch<BlogArticleSummary[]>(
  "/api/articles",
  {
    default: () => [],
    query: { limit: 5 },
  },
);

useSeoMeta({
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  ogTitle: DEFAULT_TITLE,
  ogDescription: DEFAULT_DESCRIPTION,
  ogImage: imageUrl(),
  ogUrl: absoluteUrl("/"),
  twitterCard: "summary_large_image",
  twitterTitle: DEFAULT_TITLE,
  twitterDescription: DEFAULT_DESCRIPTION,
  twitterImage: imageUrl(),
});

useHead({
  link: [{ rel: "canonical", href: absoluteUrl("/") }],
});
</script>

<template>
  <div>
    <h1 class="sr-only">Colton Padden — Experiments, talks, and blog</h1>
    <div class="container pt-3">
      <SectionHeading id="experiments" title="Experiments" />
    </div>
    <SectionExperiments :limit="6" homepage tightTop />
    <SectionTalks :limit="3" class="pb-6" />
    <SectionBlogPosts class="pb-9" :articles="articles" />
  </div>
</template>
