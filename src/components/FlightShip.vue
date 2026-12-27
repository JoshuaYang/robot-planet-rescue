<script setup lang="ts">
import placement from "../../public/assets/spaceship/placement.json";
import type { GemId } from "../domain/model";
import { assetUrl } from "../resources/catalog";

defineProps<{
  installed: readonly GemId[];
  lifting?: boolean;
  igniting?: boolean;
}>();
const coordinate = (point: number[]) => ({
  left: `${((point[0] ?? 0) / placement.canvas[0]!) * 100}%`,
  top: `${((point[1] ?? 0) / placement.canvas[1]!) * 100}%`,
});
const slotWidth = (size: number[]) =>
  `${((size[0] ?? 0) / placement.canvas[0]!) * 100}%`;
</script>

<template>
  <div class="launch-ship" :class="{ lifting }">
    <img
      class="ship-hull"
      :src="assetUrl('spaceship/spaceship.png')"
      alt="五槽救援飞船"
    />
    <img
      v-for="slot in placement.slots.filter(({ gem }) =>
        installed.includes(gem as GemId),
      )"
      :key="slot.gem"
      class="ship-energy-gem"
      :src="assetUrl(`gems/v2/${slot.gem}.png`)"
      alt=""
      :style="{
        ...coordinate(slot.center),
        width: slotWidth(slot.displaySize),
      }"
    />
    <template v-if="lifting || igniting">
      <img
        v-for="(point, index) in placement.thrusters"
        :key="index"
        class="ship-flame"
        :src="assetUrl('effects/flame-full.png')"
        alt=""
        :style="{
          ...coordinate(point),
          '--flame-x': `-${(placement.flameAnchor[0]! / 256) * 100}%`,
          '--flame-y': `-${(placement.flameAnchor[1]! / 256) * 100}%`,
        }"
      />
    </template>
    <slot />
  </div>
</template>
