<script setup lang="ts">
import { assetUrl } from "../../resources/catalog";
defineProps<{ portrait: string; feedback: string; message: string }>();
</script>
<template>
  <div class="dialogue">
    <img :src="assetUrl(portrait)" alt="小布" />
    <div aria-live="polite">
      <strong>小布</strong>
      <p :class="{ 'operation-feedback': feedback }">
        {{ message }}
      </p>
    </div>
  </div>
</template>
