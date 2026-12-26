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

<style scoped>
.gem-progress {
  container-type: inline-size;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-width: 0;
  padding: 0 0.95cqw;
  border: 0.16cqw solid #7adfff;
  border-radius: 1.52cqw;
  box-shadow:
    var(--shine),
    0 0.2cqw 0.25cqw #014a8190;
  background: linear-gradient(161deg, #006fc2, #003674 66%, #00498c);
  text-shadow: 0 0.1em 0.13em #00204d;
}
.planet-header .gem-progress {
  margin-left: auto;
  width: var(--planet-gems-width);
}
.play-header .gem-progress {
  grid-column: 4;
}
.gem-progress strong {
  font-size: 6.6cqw;
  color: #ffed49;
  white-space: nowrap;
}
.gem-progress img {
  width: 9.8cqw;
  aspect-ratio: 1;
  filter: drop-shadow(0 0.13em 0.1em #001c42);
}
.gem-progress .unearned {
  filter: grayscale(1) brightness(0.76);
  opacity: 0.87;
}
@media (max-width: 900px) {
  .play-header .gem-progress {
    grid-column: auto;
    width: clamp(210px, 38cqw, 300px);
    min-height: 44px;
  }
}
@media (max-width: 480px) {
  .play-header .gem-progress {
    grid-column: 1 / -1;
    width: 100%;
  }
}
</style>
