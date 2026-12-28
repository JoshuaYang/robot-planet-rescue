<script setup lang="ts">
import VoicePortrait from "../VoicePortrait.vue";
import { assetUrl } from "../../resources/catalog";
defineProps<{ portrait: string; message: string; reminder?: string }>();
</script>
<template>
  <div class="dialogue">
    <VoicePortrait :src="assetUrl(portrait)" alt="小布" />
    <div aria-live="polite">
      <strong>小布</strong>
      <p>
        {{ message
        }}<span v-if="reminder" class="reminder">{{ reminder }}</span>
      </p>
    </div>
  </div>
</template>
<style scoped>
.reminder {
  display: inline-block;
  max-width: 100%;
}
</style>
