<script setup lang="ts">
import { ref } from "vue";

function nextTrail() {
  return {
    left: 37 + Math.random() * 7 + "%",
    animationDelay: 11 + Math.random() * 8 + "s",
  };
}
const trail = ref(nextTrail());
const pass = ref(0);
function repeat() {
  trail.value = nextTrail();
  pass.value++;
}
</script>
<template>
  <div class="cover-stars" aria-hidden="true">
    <i v-for="n in 5" :key="n" />
    <span
      :key="'trail' + pass"
      class="sky-trail"
      :style="trail"
      @animationend="repeat"
    />
  </div>
</template>
