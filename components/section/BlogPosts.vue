<script setup lang="ts">
import type { BlogArticleSummary } from "../../shared/types/article";

const props = defineProps<{
  articles: BlogArticleSummary[];
  standalone?: boolean;
}>();

const headingId = computed(() => (props.standalone ? "blog-title" : "blog"));
</script>

<template>
  <section :aria-labelledby="headingId" class="text-foreground container">
    <SectionHeading :id="headingId" title="Blog" :standalone="standalone" />

    <ol role="list" class="pt-1">
      <li v-for="(article, index) in articles" :key="article._id">
        <NuxtLink
          :to="article.path"
          :prefetch-on="{ visibility: false, interaction: true }"
          class="board-row group py-2 font-mono text-sm leading-snug focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 dark:focus-visible:outline-amber-300"
        >
          <span
            aria-hidden="true"
            class="text-xs text-stone-600 tabular-nums group-hover:text-amber-800 group-focus-visible:text-amber-800 dark:text-stone-400 dark:group-hover:text-amber-300 dark:group-focus-visible:text-amber-300"
          >
            {{ String(index + 1).padStart(2, "0") }}
          </span>
          <component
            :is="standalone ? 'h2' : 'h3'"
            class="min-w-0 wrap-anywhere"
          >
            <span
              class="board-subject group-hover:underline group-focus-visible:underline"
            >
              <BlogArticleTitle :title="article.title" />
            </span>
            <span
              v-if="article.external_url"
              class="ml-2 text-xs text-stone-600 dark:text-stone-400"
            >
              [{{ externalSite(article) }}]
            </span>
          </component>
          <time
            :datetime="article.date"
            class="col-start-2 justify-self-end text-xs whitespace-nowrap text-stone-600 tabular-nums sm:col-start-3 dark:text-stone-400"
          >
            {{ article.date.slice(0, 10) }}
          </time>
        </NuxtLink>
      </li>
    </ol>
    <SectionIndexLink v-if="!standalone" title="Blog" to="/blog/" />
  </section>
</template>

<style scoped>
.board-row {
  display: grid;
  grid-template-columns: 1.5rem minmax(0, 1fr);
  align-items: baseline;
  gap: 0.15rem 0.5rem;
}

@media (min-width: 640px) {
  .board-row {
    grid-template-columns: 1.5rem minmax(0, 1fr) auto;
    column-gap: 0.75rem;
  }
}

.board-subject :deep(code) {
  font: inherit;
}
</style>
