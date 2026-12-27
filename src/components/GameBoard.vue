<script setup lang="ts">
import UiIcon from "./UiIcon.vue";
import { computed, ref, watch } from "vue";
import type { Direction } from "../domain/model";
import type { ExecutionState } from "../engine/executor";
import type { TeachingLevel } from "../levels/catalog";
import { kitPath, workspaceTile } from "../resources/workspaceTiles";
import { forestTile } from "../resources/forest";
import { assetUrl } from "../resources/catalog";

const props = defineProps<{
  level: TeachingLevel;
  state: ExecutionState;
  walking: boolean;
  speed: number;
}>();
const directions: Record<
  Direction,
  { row: number; angle: number; name: string }
> = {
  south: { row: 0, angle: 180, name: "下" },
  north: { row: 1, angle: 0, name: "上" },
  west: { row: 2, angle: -90, name: "左" },
  east: { row: 3, angle: 90, name: "右" },
};
const facing = computed(() => directions[props.state.robot.direction]);
const tiles = computed(() =>
  props.level.map.cells.flat().map((cell, index) => {
    const x = index % props.level.map.columns;
    const y = Math.floor(index / props.level.map.columns);
    const excavated = cell.ore && props.state.mined.includes(`${x},${y}`);
    const rule = cell.mechanism;
    if (rule?.kind === "gate" || rule?.kind === "signal") {
      const gate = rule.kind === "gate";
      const green = props.state.signals[rule.id] === "green";
      return {
        variants: [
          {
            src: assetUrl(
              gate
                ? kitPath("checkpoint/door-closed")
                : kitPath("checkpoint/light-red"),
            ),
            label: gate ? "智能门关闭" : "红灯 · 停",
          },
          {
            src: assetUrl(
              gate
                ? kitPath("checkpoint/door-open")
                : kitPath("checkpoint/light-green"),
            ),
            label: gate ? "智能门开启" : "绿灯 · 行",
          },
        ],
        selected: Number(green),
        marker: gate ? "" : green ? "行" : "停",
        kind: gate ? (green ? "open" : "closed") : green ? "go" : "stop",
      };
    }
    if (rule?.kind === "repair") {
      const fixed = props.state.status === "success";
      return {
        variants: [
          {
            src: assetUrl("tiles/workspace/v5/workshop/machine-broken.png"),
            label: "机器故障",
          },
          {
            src: assetUrl("tiles/workspace/v5/workshop/machine-fixed.png"),
            label: "机器已修复",
          },
        ],
        selected: Number(fixed),
        marker: fixed ? "正常" : "故障",
        kind: fixed ? "fixed" : "fault",
      };
    }
    return {
      variants: [
        {
          src: assetUrl(
            props.level.id === "forest"
              ? forestTile(cell.tile, index, props.level.map.columns)
              : workspaceTile(
                  cell.tile,
                  index,
                  props.level.map.columns,
                  Boolean(cell.ore && !excavated),
                  Boolean(cell.scenery),
                ),
          ),
          label: cell.ore ? (excavated ? "已挖矿石" : "可挖矿石") : "",
        },
      ],
      kind: cell.tile.endsWith(".start")
        ? "start"
        : cell.tile.endsWith(".goal")
          ? "goal"
          : cell.walkable
            ? "path"
            : "obstacle",
      floor:
        cell.ore && !excavated
          ? assetUrl(
              workspaceTile(
                cell.tile,
                index,
                props.level.map.columns,
                false,
                false,
              ),
            )
          : undefined,
      terrain: cell.tile,
      scenery: cell.scenery,
      selected: 0,
      marker: "",
    };
  }),
);
const impact = ref(0);
watch(
  () => props.state.events,
  (events) => {
    if (
      events.some(
        (event) => event.type === "collision" || event.type === "emptyOre",
      )
    )
      impact.value++;
  },
);
const bump = computed(() =>
  props.state.events.some(
    (event) => event.type === "collision" || event.type === "emptyOre",
  ),
);
const cheerArt = assetUrl("characters/bobo-actions/celebrate.png");
const bumpArt = assetUrl("characters/bobo-actions/v2/collision.webp");
const idleAtlas = assetUrl("characters/bobo-idle/atlas.png");
const walkAtlas = assetUrl("characters/bobo-walk/atlas.png");
const gem = computed(() => assetUrl(`gems/v2/${props.level.reward.gem}.png`));
</script>

<template>
  <div class="board-space">
    <div
      class="board"
      :class="{ idle: state.status === 'idle' && !walking }"
      role="group"
      :aria-label="`${level.map.columns}列${level.map.rows}行的二维地图`"
      :style="{
        '--columns': level.map.columns,
        '--rows': level.map.rows,
        '--move': `${280 / speed}ms`,
        '--idle-atlas': `url('${idleAtlas}')`,
        '--walk-atlas': `url('${walkAtlas}')`,
      }"
    >
      <div
        v-for="(tile, index) in tiles"
        :key="index"
        class="tile-cell"
        :style="
          tile.floor
            ? {
                backgroundImage: 'url(' + tile.floor + ')',
                backgroundSize: 'cover',
              }
            : undefined
        "
        :data-kind="level.id === 'forest' ? undefined : tile.kind"
        :data-terrain="level.id === 'forest' ? tile.terrain : undefined"
        :class="{ 'tile-scenery': tile.scenery, 'ore-present': tile.floor }"
      >
        <img
          v-for="(variant, variantIndex) in tile.variants"
          v-show="variantIndex === tile.selected"
          :key="variant.src"
          class="tile"
          :src="variant.src"
          :alt="variant.label"
          draggable="false"
        />
        <span v-if="tile.marker" class="tile-marker" aria-hidden="true">{{
          tile.marker
        }}</span>
      </div>
      <div
        class="board-piece gem-piece"
        :class="{
          'mining-goal': level.id === 'mine',
          'gem-collected': state.status === 'success',
        }"
        :style="{ '--x': level.goal.x, '--y': level.goal.y }"
      >
        <img
          :src="gem"
          :alt="state.status === 'success' ? '已获得宝石' : '目标宝石'"
        />
      </div>
      <div
        class="board-piece robot-piece"
        :class="{ walking, collision: state.status === 'blocked' }"
        :style="{
          '--x': state.robot.position.x,
          '--y': state.robot.position.y,
          '--facing': facing.row,
        }"
        :aria-label="`小布，第${state.robot.position.y + 1}行第${state.robot.position.x + 1}列，朝${facing.name}`"
        role="img"
        :data-x="state.robot.position.x"
        :data-y="state.robot.position.y"
        :data-direction="state.robot.direction"
      >
        <img
          v-if="bump"
          :key="impact"
          class="robot-bump"
          :src="bumpArt"
          alt=""
        />
        <img
          v-else-if="state.status === 'success' && !walking"
          class="robot-cheer"
          :src="cheerArt"
          alt=""
        />
        <span v-else class="robot-sprite"></span>
        <span
          v-if="state.status !== 'success'"
          class="facing"
          aria-hidden="true"
        >
          <UiIcon name="forward" :style="{ rotate: facing.angle + 'deg' }" />
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .idle .robot-sprite {
    animation: robot-idle 4.5s ease-in-out infinite;
  }
  .idle .gem-piece img {
    position: relative;
    animation: goal-hover 3.8s ease-in-out infinite;
  }
  .idle .gem-piece::before {
    content: "";
    position: absolute;
    inset: 4%;
    background: radial-gradient(circle, #fffbd6 15%, transparent 70%);
    animation: standby-light 3.8s ease-in-out infinite;
  }
  .idle .mining-goal::before {
    inset: 0 0 46% 46%;
  }
  @keyframes robot-idle {
    50% {
      translate: 0 -2.5%;
    }
  }
  @keyframes goal-hover {
    50% {
      translate: 0 -5%;
    }
  }

  .idle::before,
  .idle .tile-cell::before {
    pointer-events: none;
  }
  [data-theme="training"] .idle::before {
    content: "";
    position: absolute;
    z-index: 1;
    top: 0;
    left: 47%;
    width: 1.5%;
    height: 0.24vw;
    border-radius: 1vw;
    background: #ecffff;
    box-shadow:
      0 0 0.4vw #00baff,
      2vw 0 #ecffff,
      2vw 0 0.4vw cyan;
    animation: standby-light 3.8s ease-in-out infinite;
  }
  .idle
    [data-terrain="forest.tree"]:nth-child(
      -n + 2 of [data-terrain="forest.tree"]
    )::before {
    content: "";
    position: absolute;
    z-index: 1;
    width: 15%;
    height: 10%;
    top: 20%;
    left: 60%;
    border-radius: 100% 0 100% 0;
    background: linear-gradient(35deg, #b4dc25 48%, #fff8a5 50%, #e8f35a 58%);
    animation: leaf-drift 9s ease-in-out infinite;
  }
  .idle
    [data-terrain="forest.tree"]:nth-child(
      2 of [data-terrain="forest.tree"]
    )::before {
    animation-delay: -4.5s;
  }
  @keyframes leaf-drift {
    0%,
    30%,
    100% {
      opacity: 0;
    }
    5% {
      opacity: 1;
    }
    14% {
      translate: -160% 225%;
      rotate: -50deg;
    }
    22% {
      opacity: 0.9;
    }
    30% {
      translate: 55% 610%;
      rotate: 75deg;
    }
  }

  .idle :is(.ore-present, [data-kind="fault"])::before {
    content: "";
    position: absolute;
    z-index: 1;
    top: 20%;
    right: 24%;
    width: 21%;
    aspect-ratio: 1;
    background: #fffbd3;
    clip-path: polygon(
      50% 0,
      62% 38%,
      100% 50%,
      62% 62%,
      50% 100%,
      38% 62%,
      0 50%,
      38% 38%
    );
    animation: tile-glint 6s ease-in-out infinite;
  }
  .idle .ore-present:nth-child(2 of .ore-present)::before {
    animation-delay: -2s;
  }
  .idle .ore-present:nth-child(3 of .ore-present)::before {
    animation-delay: -4s;
  }
  .idle [data-kind="fault"]::before {
    top: 1%;
    right: 9%;
    background: #ffcd58;
    animation-duration: 4s;
  }
  @keyframes tile-glint {
    0%,
    20%,
    100% {
      opacity: 0;
      scale: 0.35;
    }
    10% {
      opacity: 1;
      scale: 1.15;
    }
  }
  .idle :is([data-kind="stop"], [data-kind="go"])::before {
    content: "";
    position: absolute;
    inset: 7% 15%;
    border-radius: 24%;
    box-shadow: 0 0 0.45vw 0.12vw #fff;
    animation: standby-light 3.6s ease-in-out infinite;
  }
  @keyframes standby-light {
    0%,
    100% {
      opacity: 0.2;
    }
    50% {
      opacity: 0.95;
    }
  }
}
</style>
