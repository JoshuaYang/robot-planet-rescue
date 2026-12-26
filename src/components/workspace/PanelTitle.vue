<script setup lang="ts">
defineProps<{ icon?: "case" | "list" }>();
</script>
<template>
  <h2>
    <svg v-if="icon" viewBox="0 0 48 48" aria-hidden="true">
      <g v-if="icon === 'case'" stroke="#9c5900" stroke-width="1.5">
        <path
          d="M15 16v-5q0-5 5-5h8q5 0 5 5v5"
          stroke="#ffdf45"
          fill="none"
          stroke-width="5"
        />
        <rect x="3" y="14" width="42" height="28" rx="6" fill="#ffbd16" />
        <rect x="3" y="13" width="42" height="13" rx="5" fill="#ffe052" />
        <rect x="19" y="23" width="10" height="9" rx="2" fill="#0065a3" />
      </g>
      <g v-else>
        <rect
          x="5"
          y="4"
          width="38"
          height="40"
          rx="6"
          fill="#83deff"
          stroke="white"
          stroke-width="2"
        />
        <path
          d="M14 13h2m6 0h12M14 24h2m6 0h12M14 35h2m6 0h12"
          stroke="#0069bd"
          stroke-width="5"
          stroke-linecap="round"
        />
      </g>
    </svg>
    <slot />
  </h2>
</template>
