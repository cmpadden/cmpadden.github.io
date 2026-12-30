<template>
  <div class="site-frame bg-white p-3 dark:bg-black">
    <main
      class="site-noise-surface noise-bg min-h-[calc(100dvh-24px)] bg-white [--noise-opacity:0.08] dark:bg-black dark:[--noise-opacity:0.28]"
    >
      <Header />
      <slot />
    </main>
  </div>
</template>

<style>
/* Only the fixed overlay draws the frame. A gradient on the scrolling wrapper
 * would expose a second border when its bottom padding comes into view. */
.site-frame::after {
  content: "";
  position: fixed;
  inset: 0;
  border: 12px solid;
  border-image: linear-gradient(to bottom, #ea580c, #dc2626) 1;
  pointer-events: none;
  z-index: 60;
}
</style>
