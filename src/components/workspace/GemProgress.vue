<script setup lang="ts">
import type { GemId } from "../../domain/model";
import { assetUrl } from "../../resources/catalog";
defineProps<{ gems: readonly GemId[] }>();
const gemOrder = ["command", "sequence", "loop", "condition", "debug"] as const;
</script>
<template>
  <div class="gem-progress" :aria-label="`能量宝石 ${gems.length}/5`">
    <strong>能量宝石 {{ gems.length }}/5</strong>
    <img
      v-for="gem in gemOrder"
      :key="gem"
      :src="assetUrl(`gems/gems/${gem}.png`)"
      alt=""
      :class="{ unearned: !gems.includes(gem) }"
    />
  </div>
</template>
