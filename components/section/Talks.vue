<script setup>
const props = defineProps({
  standalone: Boolean,
  limit: Number,
});

const headingId = computed(() => (props.standalone ? "talks-title" : "talks"));

const talks = [
  {
    title: "Building an analytics agent with eve",
    event: "Data Outpost 2026",
    date: new Date("2026-11-04"),
    href_slides: "/slides/data-outpost-2026.pdf",
  },
  {
    title:
      "The eve Framework: Agentic payments and building a shopping assistant",
    event: "NY Stripe Developer Meetup",
    date: new Date("2026-10-22"),
    href_slides: "/slides/stripe-developer-meetup-ny-2026.pdf",
    href_video: "https://www.youtube.com/watch?v=K6HMKNECgqk",
  },
  {
    title: "Enabling community education with a little help from AI",
    event: "All Things Open 2025",
    date: new Date("2025-10-14"),
    href_slides: "/slides/ato-2025.pdf",
    href_video: "https://youtu.be/7Yz6i5YIytA?si=VY7uPOtRPau8Luok",
  },
  {
    title: "Abstractions: Enabling Data Teams Through Reduced Complexity",
    event: "MDS Fest 3.0",
    date: new Date("2025-05-05"),
    href_slides: "/slides/abstractions.pdf",
    href_video:
      "https://www.secoda.co/mds-fest-3-0/abstractions-enabling-data-teams-through-reduced-complexity",
  },
  {
    title: "Building Breakthrough AI Applications with Not Diamond",
    event: "Dagster Deep Dive",
    date: new Date("2025-02-11"),
    href_slides:
      "https://github.com/dagster-io/talks/blob/main/slides/deep-dive-not-diamond.pdf",
    href_video: "https://www.youtube.com/watch?v=iwAhzS4EMkw",
  },
  {
    title: "Shifting Left and Moving Forward with MotherDuck",
    event: "Dagster Deep Dive",
    date: new Date("2025-01-15"),
    href_slides:
      "https://github.com/dagster-io/talks/blob/88651b705102e0558908e333495b4c21451310ca/slides/deep-dive-motherduck-atproto-demo.pdf",
    href_code:
      "https://github.com/dagster-io/dagster/tree/aadfade92c7faebb0a92bd7006c4eb1934cd1982/examples/docs_projects/project_atproto_dashboard",
    href_video: "https://youtu.be/z3trqkKPbsI?feature=shared",
  },
  {
    title: "Orchestrating ML Workloads with Dagster & Modal",
    event: "Dagster Deep Dive",
    date: new Date("2024-09-24"),
    href_slides:
      "https://github.com/dagster-io/talks/blob/main/slides/deep-dive-dagster-modal-demo.pdf",
    href_code: "https://github.com/dagster-io/dagster-modal-demo",
  },
  {
    title: "Data Quality: Building Reliable Data Platforms",
    event: "Dagster Deep Dive",
    date: new Date("2024-08-06"),
    href_slides:
      "https://github.com/dagster-io/talks/blob/main/slides/deep-dive-data-quality.pdf",
    href_video: "https://www.youtube.com/watch?v=vT0sSKEPE3A",
  },
  {
    title: "From local development to production",
    event: "MotherDuck and Dagster",
    date: new Date("2024-04-18"),
    href_slides:
      "https://github.com/dagster-io/talks/blob/main/slides/motherduck-dagster-evidence-hybrid-compute.pdf",
    href_video: "https://www.youtube.com/watch?v=cOSiMMb_rjk",
    href_code:
      "https://github.com/dagster-io/talks/tree/main/motherduck-dagster-hybrid-compute",
  },
  {
    title: "Configurations and Resources",
    event: "Dagster Deep Dive",
    date: new Date("2024-03-05"),
    href_slides:
      "https://github.com/dagster-io/talks/blob/main/slides/02-deep-dive-resources.pdf",
    href_video: "https://www.youtube.com/watch?v=i6m7k16W-yg",
    href_code:
      "https://github.com/dagster-io/talks/tree/main/dagster-deep-dives/dagster_deep_dives/resources_and_configurations",
  },
];

const visibleTalks = computed(() => talks.slice(0, props.limit));

const resources = [
  { key: "href_slides", label: "slides" },
  { key: "href_video", label: "video" },
  { key: "href_code", label: "source" },
];

// todo - self host slides
</script>

<template>
  <section :aria-labelledby="headingId" class="text-foreground container">
    <SectionHeading :id="headingId" title="Talks" :standalone="standalone" />

    <ol role="list" class="pt-1">
      <li
        v-for="(talk, index) in visibleTalks"
        :key="talk.title"
        class="grid grid-cols-[1.5rem_minmax(0,1fr)] items-baseline gap-x-2 py-2 font-mono text-sm leading-snug sm:grid-cols-[1.5rem_minmax(0,1fr)_auto] sm:gap-x-3"
      >
        <span
          aria-hidden="true"
          class="text-xs text-stone-600 tabular-nums dark:text-stone-400"
        >
          {{ String(index + 1).padStart(2, "0") }}
        </span>
        <div class="min-w-0 wrap-anywhere">
          <component :is="standalone ? 'h2' : 'h3'">{{ talk.title }}</component>
          <div
            class="flex flex-wrap items-baseline gap-x-3 text-xs text-stone-600 dark:text-stone-400"
          >
            <p>{{ talk.event }}</p>
            <div class="flex flex-wrap gap-x-2">
              <a
                v-for="resource in resources.filter(({ key }) => talk[key])"
                :key="resource.key"
                :href="talk[resource.key]"
                :aria-label="`${resource.label} for ${talk.title} (opens in a new tab)`"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-6 items-center hover:text-amber-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 dark:hover:text-amber-300 dark:focus-visible:outline-amber-300"
              >
                [{{ resource.label }}]
              </a>
            </div>
          </div>
        </div>
        <time
          :datetime="talk.date.toISOString().slice(0, 10)"
          class="col-start-2 justify-self-end text-xs whitespace-nowrap text-stone-600 tabular-nums sm:col-start-3 dark:text-stone-400"
        >
          {{ talk.date.toISOString().slice(0, 10) }}
        </time>
      </li>
    </ol>
    <SectionIndexLink v-if="!standalone" title="Talks" to="/talks/" />
  </section>
</template>
