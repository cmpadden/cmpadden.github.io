<script setup>
const title = "Experiments";
const description =
  "Interactive browser experiments by Colton Padden, including audio visualizers, MIDI tools, generative art, and small utilities.";

usePageSeo({
  title,
  description,
  path: "/experiments",
});
</script>

<template>
  <div class="text-foreground min-h-screen py-3">
    <div class="container">
      <SectionHeading id="experiments-title" :title="title" standalone />
    </div>
    <SectionExperiments tightTop />
  </div>
</template>
