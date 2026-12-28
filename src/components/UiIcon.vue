<script setup lang="ts">
defineProps<{ name: string }>();
const paths: Record<string, string> = {
  motion: "M3 7h5M1.8 12H7M3 17h5M12 5l10 7-10 7z",
  motionOff: "M3 7h2M2 12h5M3 17h5M12 5l10 7-2 1.4M12 15v4l2.3-1.6M3 3l18 18",
  voice:
    "M3 10V7Q3 4 6 4H18Q21 4 21 7V14Q21 17 18 17H12L7 21V17H6Q3 17 3 14Z M8 10v2M12 8v5M16 10v2",
  voiceOff: "M3 3L21 21M9 4H18Q21 4 21 7V14M15 17H12L7 21V17H6Q3 17 3 14V8",
  speaker: "M3 9h4l5-5v16l-5-5H3z M16 9q3 3 0 6 M19 5q6 7 0 14",
  muted: "M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6",
  settings:
    "M12 8v-4m0 16v-4M8 12H4m16 0h-4M9 9 6 6m12 12-3-3m0-6 3-3M6 18l3-3m7-3a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  gem: "M2 9l5-6h10l5 6-10 12zM2 9h20M12 3 8 9l4 12 4-12z",
  gear: "M10 2h4l.5 2.5 2 .9 2.3-1.2 2.6 3-1.4 2 .6 1.5 2.4.6v3.3l-2.6.5-.9 1.7 1.1 2-2.8 2.5-2-1.3-1.5.6-.5 2.4h-3.6l-.6-2.5-1.8-.8-2.2 1.1-2.4-2.7 1.3-2.2-.8-1.8L1 14v-4l2.6-.5.9-1.9-1.1-2L6 3.1l2.1 1.3 1.4-.5z M16 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0",
  shrink: "M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4",
  close: "M5 5l14 14M19 5 5 19",
  screen: "M2.5 4h19M4 4v12h16V4M12 16v2l-4 3m4-3 4 3",
  chat: "M12 3C6.4 3 2.3 6.5 2.3 11.3c0 2.4 1.1 4.5 3.1 6L4.3 21l5.1-1.7c.8.2 1.7.3 2.6.3 5.6 0 9.7-3.5 9.7-8.3S17.6 3 12 3Z M8 11.4h.01M12 11.4h.01M16 11.4h.01",
  party:
    "M2.6 21.4 7 8.6 15.4 17zM5.5 13l5.5 5.5M12 7q2-1.5 1.8-4.4M17 12q1.6-2 4.4-1.8M16 8l3-3M6 3.5h.01M20.5 18h.01",
  fullscreen: "M5 10V5h5m4 0h5v5m0 4v5h-5m-4 0H5v-5",

  mine: "M3 19h18M4 16l4-9 4 6 4-10 5 13z",
  checkpoint: "M8 4h8v15H8zm4 3v1m0 3v1m0 3v1",
  workshop: "M14 7a5 5 0 0 1 6-3l-4 4 1 2 2 1 4-4a5 5 0 0 1-6 6l-8 8-3-3 8-8z",
  dig: "m5 21 12-13M7 5c5-2 10 0 13 5l-3 2C14 8 11 7 6 8z",
  repeat: "M20 9a8 8 0 1 0 0 6m0-12v6h-6",
  if: "M12 3l4 4-4 4-4-4zm0 8v3m-6 5v-5h12v5",
  wait: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 4v5l3 2",
  halt: "M6 6h12v12H6z",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  back: "M10 6l-6 6 6 6M4 12h16",
  next: "M14 6l6 6-6 6M20 12H4",
  training: "M5 8l7-4 7 4v8l-7 4-7-4zM5 8l7 4 7-4m-7 4v8",
  forest: "M12 3l5 6h-2l5 7H4l5-7H7zM12 16v5",
  forward: "M12 20V5m-6 6 6-6 6 6",
  turnLeft: "M20 19v-3a6 6 0 0 0-6-6H4m0 0 5-5m-5 5 5 5",
  turnRight: "M4 19v-3a6 6 0 0 1 6-6h10m0 0-5-5m5 5-5 5",
  reorderUp: "M11 7h9m-9 5h9m-9 5h9M5 17V7m-3 3 3-3 3 3",
  reorderDown: "M11 7h9m-9 5h9m-9 5h9M5 7v10m-3-3 3 3 3-3",
  trash: "M4 7h16m-11 0V4h6v3m-9 0 1 13h10l1-13m-8 4v5m4-5v5",
  undo: "M10 5l-5 5 5 4m-5-4h8a5 5 0 0 1 0 10h-2",
  clear: "m4 14 9-9 6 6-8 8H9zm5-5 6 6m-4 4h9",
  play: "m8 5 12 7-12 7z",
  pause: "M9 5v14m6-14v14",
  stop: "M6 6h12v12H6z",
  step: "m5 6 9 6-9 6zm13 0v12",
  hint: "M9 18h6m-5 3h4m-5-5c0-2-3-3-3-7a6 6 0 0 1 12 0c0 4-3 5-3 7",
  reset: "M4 10a8 8 0 1 1 1 7m-1-7V4m0 6h6",
  flag: "M5 21V4m0 1c5-4 9 3 14-1v10c-5 4-9-3-14 1",
  speed: "M4 17a8 8 0 1 1 16 0zm8-2 4-5",
};
</script>
<template>
  <svg
    class="ui-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2.4"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <g v-if="name === 'launch'" fill="currentColor" stroke="none">
      <path
        fill-rule="evenodd"
        d="M7 12.7C9.5 6.6 14.5 2.3 21 2a1 1 0 0 1 1 1c-.3 6.5-4.6 11.5-10.7 14L7 12.7ZM17.9 8.5a2.4 2.4 0 1 0-4.8 0 2.4 2.4 0 1 0 4.8 0Z"
      />
      <path
        d="M8.3 7.8C5.6 7.8 3.5 9 2 11.6q-.5.9.5 1l3.1.1Q6.7 10 8.3 7.8ZM16.2 15.7c0 2.7-1.2 4.8-3.8 6.3q-.9.5-1-.5l-.1-3.1q2.7-1.1 4.9-2.7ZM6.2 14.1l3.7 3.7C8.5 20.5 5.5 21.5 2 22c.5-3.5 1.5-6.5 4.2-7.9Z"
      />
    </g>
    <g v-else-if="name === 'levels'">
      <rect
        v-for="(x, i) in [3.5, 14.5, 3.5, 14.5]"
        :key="i"
        :x="x"
        :y="i < 2 ? 3.5 : 14.5"
        width="6"
        height="6"
        rx="0.8"
      />
    </g>
    <path v-else :d="paths[name]" />
  </svg>
</template>
