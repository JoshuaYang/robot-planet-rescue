<script setup lang="ts">
import type { GemId } from "../domain/model";
import { energyGems } from "../domain/flight";
import { assetUrl } from "../resources/catalog";
defineProps<{ gems: readonly GemId[] }>();
</script>

<template>
  <div class="map-gems" :aria-label="`能量宝石 ${gems.length}/5`">
    <strong>能量宝石 {{ gems.length }}/5</strong>
    <img
      v-for="gem in energyGems"
      :key="gem"
      :src="assetUrl(`gems/gems/${gem}.png`)"
      :class="{ missing: !gems.includes(gem) }"
      alt=""
    />
  </div>
</template>
