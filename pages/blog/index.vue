<script setup lang="ts">
import type { BlogArticleSummary } from "../../shared/types/article";

const { data: articles } = await useFetch<BlogArticleSummary[]>(
  "/api/articles",
  {
    default: () => [],
  },
);

const title = "Blog";
const description =
  "Technical articles about programming, data engineering, homelab infrastructure, and creative browser experiments.";

usePageSeo({ title, description, path: "/blog" });
</script>

<template>
  <SectionBlogPosts :articles="articles" standalone class="min-h-screen py-3" />
</template>
