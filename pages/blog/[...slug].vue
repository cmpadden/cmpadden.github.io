<script setup lang="ts">
import type { BlogArticle } from "../../shared/types/article";

const route = useRoute();

const slug = computed(() => {
  const value = route.params.slug;
  return Array.isArray(value) ? value.filter(Boolean).join("/") : value;
});

const { data: page, error } = await useFetch<BlogArticle>(
  () => `/api/articles/${slug.value}`,
);

// Propagate API failures to the shared error page, including SPA navigation.
if (error.value || !page.value) {
  throw createError({
    statusCode: error.value?.statusCode || 404,
    statusMessage:
      error.value?.statusCode === 404 || !error.value
        ? "Article not found"
        : "Unable to load article",
    fatal: true,
  });
}

const isExternal = computed(() => Boolean(page.value?.external_url));
const isDraft = computed(() => Boolean(page.value?.draft));
const title = computed(() => pageTitle(page.value?.title));
const description = computed(() => articleDescription(page.value));
const canonical = computed(() => {
  const article = page.value;

  return (
    article?.canonical_url || article?.external_url || absoluteUrl(route.path)
  );
});
const socialImage = computed(() =>
  imageUrl(page.value?.cover_image || page.value?.img, route.path),
);
const publishedDate = computed(() =>
  page.value?.date ? new Date(page.value.date).toISOString() : undefined,
);
const tags = computed(() => page.value?.tags ?? []);
const categories = computed(() => page.value?.categories ?? []);
const jsonLd = computed(() => {
  if (!page.value || isExternal.value) {
    return undefined;
  }

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: page.value.title,
    description: description.value,
    datePublished: publishedDate.value,
    dateModified: publishedDate.value,
    mainEntityOfPage: absoluteUrl(route.path),
    url: absoluteUrl(route.path),
    image: socialImage.value,
    author: {
      "@type": "Person",
      name: SITE_NAME,
      url: SITE_ORIGIN,
    },
    publisher: {
      "@type": "Person",
      name: SITE_NAME,
      url: SITE_ORIGIN,
    },
    keywords: [...tags.value, ...categories.value].join(", "),
  };
});

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogImage: socialImage,
  ogUrl: canonical,
  ogType: "article",
  articlePublishedTime: publishedDate,
  twitterCard: "summary_large_image",
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: socialImage,
});

useHead(() => ({
  link: [{ rel: "canonical", href: canonical.value }],
  meta: [
    isDraft.value
      ? { name: "robots", content: "noindex,nofollow" }
      : isExternal.value
        ? { name: "robots", content: "noindex,follow" }
        : undefined,
  ].filter((meta): meta is { name: string; content: string } => Boolean(meta)),
  script: jsonLd.value
    ? [
        {
          type: "application/ld+json",
          innerHTML: JSON.stringify(jsonLd.value),
        },
      ]
    : [],
}));
</script>

<template>
  <div v-if="page" class="text-foreground container py-3">
    <article class="mx-auto max-w-[72ch] pb-9" aria-labelledby="article-title">
      <NuxtLink
        to="/blog/"
        class="mb-2 inline-flex min-h-7 items-center gap-1.5 font-mono text-[13px] text-stone-700 hover:text-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 dark:text-stone-300 dark:hover:text-amber-300 dark:focus-visible:outline-amber-300"
      >
        <span aria-hidden="true">←</span> Blog
      </NuxtLink>

      <header
        class="flex items-start gap-3 border-b border-stone-400/60 pb-3 dark:border-stone-500/60"
      >
        <img
          v-if="page.cover_image || page.img"
          class="size-12 shrink-0 object-cover grayscale sm:size-14"
          :src="page.cover_image || page.img"
          alt=""
          width="56"
          height="56"
          decoding="async"
        />
        <div class="min-w-0 space-y-2">
          <h1
            id="article-title"
            class="font-mono text-xl leading-snug font-semibold wrap-anywhere sm:text-2xl"
          >
            <BlogArticleTitle :title="page.title" />
          </h1>
          <div
            class="flex flex-wrap items-baseline gap-x-2 gap-y-1 font-mono text-xs text-stone-600 tabular-nums dark:text-stone-400"
          >
            <time v-if="publishedDate" :datetime="publishedDate.slice(0, 10)">
              {{ publishedDate.slice(0, 10) }}
            </time>
            <span aria-hidden="true">·</span>
            <span>{{ page.readingTimeMinutes }} min read</span>
          </div>
        </div>
      </header>

      <p
        v-if="page.external_url"
        class="mt-4 font-mono text-xs text-stone-600 dark:text-stone-400"
      >
        Originally published at
        <a
          :href="page.external_url"
          target="_blank"
          rel="noopener noreferrer"
          class="text-amber-800 underline decoration-amber-800/40 underline-offset-3 hover:decoration-current dark:text-amber-300 dark:decoration-amber-300/40"
          >{{ externalSite(page) }} <span aria-hidden="true">↗</span
          ><span class="sr-only"> (opens in a new tab)</span></a
        >.
      </p>

      <div
        class="prose dark:prose-invert prose-headings:text-foreground prose-headings:font-mono prose-headings:font-semibold prose-h2:mt-7 prose-h2:mb-2 prose-h2:text-lg prose-h3:mt-5 prose-h3:mb-2 prose-h3:text-base prose-a:font-medium prose-a:text-amber-800 prose-a:decoration-amber-800/40 prose-a:underline-offset-3 hover:prose-a:decoration-current dark:prose-a:text-amber-300 dark:prose-a:decoration-amber-300/40 mt-5 max-w-none text-stone-700 dark:text-stone-300"
      >
        <MarkdownDocument v-if="page.document" :value="page.document" />
      </div>
    </article>
  </div>
</template>

<style scoped>
/* Keep syntax-highlighted line boxes compact. */
:deep(pre code .line) {
  min-height: 0.25rem !important;
}
</style>
