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
    const tilePath =
      props.level.id === "forest"
        ? forestTile(cell.tile, index, props.level.map.columns)
        : workspaceTile(
            cell.tile,
            index,
            props.level.map.columns,
            Boolean(cell.ore && !excavated),
            Boolean(cell.scenery),
          );
    return {
      gear: tilePath.endsWith("/workshop/gear.png"),
      variants: [
        {
          src: assetUrl(tilePath),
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
// Eye centers in the 256px cells of the four-direction idle atlas.
const eyeCenters: Record<Direction, number[]> = {
  south: [107, 149],
  north: [],
  west: [83],
  east: [173],
};
const turnDirection = computed(() => {
  const turn = props.state.events.find((event) => event.type === "turned");
  if (turn?.type !== "turned") return;
  const delta =
    directions[turn.to.direction].angle - directions[turn.from.direction].angle;
  return (delta + 360) % 360 === 90 ? "right" : "left";
});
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
        <span
          v-if="tile.gear && tile.variants[0]"
          class="gear-inset"
          aria-hidden="true"
          :style="{ backgroundImage: 'url(' + tile.variants[0].src + ')' }"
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
        <span
          v-else-if="!walking"
          :key="state.robot.direction"
          class="robot-sprite robot-pose"
          :data-turn="turnDirection"
        >
          <svg
            v-if="state.status === 'idle' && state.robot.direction !== 'north'"
            class="robot-eyes"
            viewBox="0 0 256 256"
            aria-hidden="true"
          >
            <g
              v-for="x in eyeCenters[state.robot.direction]"
              :key="x"
              :transform="'translate(' + x + ' 0)'"
            >
              <rect
                x="-14"
                y="114"
                width="28"
                height="22"
                rx="9"
                fill="#102539"
              />
              <path
                d="M-10 131 C-9 116 9 116 10 131"
                fill="none"
                stroke="#36f4ff"
                stroke-width="5"
                stroke-linecap="round"
              />
            </g>
          </svg>
        </span>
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
:where(html[data-animations="on"]) .idle .robot-sprite {
  animation: robot-idle 4.5s ease-in-out infinite;
}

:where(html[data-animations="on"]) .idle .gem-piece img {
  position: relative;
  animation: goal-hover 3.8s ease-in-out infinite;
}

:where(html[data-animations="on"]) .idle .gem-piece::before {
  content: "";
  position: absolute;
  inset: 4%;
  background: radial-gradient(circle, #fffbd6 15%, transparent 70%);
  animation: standby-light 3.8s ease-in-out infinite;
}

:where(html[data-animations="on"]) .idle .mining-goal::before {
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

:where(html[data-animations="on"]) .idle::before,
:where(html[data-animations="on"]) .idle .tile-cell::before {
  pointer-events: none;
}

:where(html[data-animations="on"]) [data-theme="training"] .idle::before {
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

:where(html[data-animations="on"])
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

:where(html[data-animations="on"])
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

:where(html[data-animations="on"])
  .idle
  :is(.ore-present, [data-kind="fault"])::before {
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

:where(html[data-animations="on"])
  .idle
  .ore-present:nth-child(2 of .ore-present)::before {
  animation-delay: -2s;
}

:where(html[data-animations="on"])
  .idle
  .ore-present:nth-child(3 of .ore-present)::before {
  animation-delay: -4s;
}

:where(html[data-animations="on"]) .idle [data-kind="fault"]::before {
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

/* Only the illuminated lens pulses. Its symbol and label stay untouched. */

:where(html[data-animations="on"])
  .idle
  :is([data-kind="stop"], [data-kind="go"])::before {
  content: "";
  position: absolute;
  z-index: 1;
  left: 35%;
  top: 19%;
  width: 30%;
  aspect-ratio: 1;
  border-radius: 50%;
  color: #ff5c49;
  box-shadow:
    0 0 0.55vw 0.13vw currentColor,
    inset 0 0 0.22vw #fff9;
  animation: standby-light 3.6s ease-in-out infinite;
}

:where(html[data-animations="on"]) .idle [data-kind="go"]::before {
  top: 51%;
  color: #78ff56;
}

:where(html[data-animations="on"])
  [data-theme="training"]
  .idle
  .gem-piece::after {
  content: "";
  position: absolute;
  inset: 10%;
  border-radius: 50%;
  border: 0.13vw solid #fff;
  box-shadow:
    0 0 0.35vw #31eaff,
    inset 0 0 0.35vw #31eaff;
  animation: target-pulse 3.8s ease-out infinite;
}

@keyframes target-pulse {
  0%,
  34% {
    opacity: 0;
    scale: 0.68;
  }
  47% {
    opacity: 0.9;
  }
  77%,
  100% {
    opacity: 0;
    scale: 1.18;
  }
}

:where(html[data-animations="on"])
  .idle
  [data-terrain="forest.bush"]:nth-child(
    6n + 2 of [data-terrain="forest.bush"]
  )::before {
  content: "";
  position: absolute;
  z-index: 1;
  top: 50%;
  left: 24%;
  width: 5%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #ffffdb;
  box-shadow: 0 0 0.26vw 0.12vw #efff3b;
  animation: firefly 7.8s ease-in-out infinite;
}

:where(html[data-animations="on"])
  .idle
  [data-terrain="forest.bush"]:nth-child(
    12n + 2 of [data-terrain="forest.bush"]
  )::before {
  animation-delay: -3.9s;
}

:where(html[data-animations="on"])
  .idle
  [data-terrain="forest.bush"]:nth-child(
    18n + 8 of [data-terrain="forest.bush"]
  )::before {
  animation-delay: -1.9s;
}

@keyframes firefly {
  0%,
  40%,
  100% {
    opacity: 0;
  }
  17% {
    opacity: 1;
    translate: 320% -440%;
  }
  40% {
    translate: 850% -110%;
  }
}

:where(html[data-animations="on"]) .idle .ore-present .tile {
  animation: ore-light 6s ease-in-out infinite;
}

:where(html[data-animations="on"])
  .idle
  .ore-present:nth-child(2 of .ore-present)
  .tile {
  animation-delay: -2s;
}

:where(html[data-animations="on"])
  .idle
  .ore-present:nth-child(3 of .ore-present)
  .tile {
  animation-delay: -4s;
}

@keyframes ore-light {
  0%,
  23%,
  100% {
    filter: brightness(1) drop-shadow(0 0 0 transparent);
  }
  10% {
    filter: brightness(1.17) drop-shadow(0 0 0.32vw #ffcb31);
  }
}

/* The original tile remains stationary outside the circular gear housing. */

:where(html[data-animations="on"]) .idle .gear-inset {
  display: block;
  position: absolute;
  inset: 0;
  background-size: 100% 100%;
  clip-path: circle(26% at 49.5% 48%);
  transform-origin: 49.5% 48%;
  animation: gear-drive 20s linear infinite;
  pointer-events: none;
}

@media (min-width: 901px) {
  :where(html[data-animations="on"]) .idle .gear-inset {
    inset: 10.5%;
  }
}

@keyframes gear-drive {
  to {
    rotate: 360deg;
  }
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

.gear-inset,
.robot-eyes {
  display: none;
}
/* Keep the atlas and arrow on separate layers so the heading stays legible. */
:where(html[data-animations="on"]) .robot-pose {
  transform-origin: 50% 76%;
}
:where(html[data-animations="on"]) .idle .robot-pose {
  position: relative;
  background-image: none;
}
:where(html[data-animations="on"]) .idle .robot-pose::before,
:where(html[data-animations="on"]) .idle .robot-pose::after {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--idle-atlas) calc(var(--facing) * 100% / 3) 0 / 400% 100%
    no-repeat;
}
:where(html[data-animations="on"]) .idle .robot-pose::before {
  clip-path: inset(24% 0 0);
}
:where(html[data-animations="on"]) .idle .robot-pose::after {
  clip-path: inset(0 0 75%);
  transform-origin: 50% 24%;
  animation: tip-sway 4.5s 0.18s ease-in-out infinite;
}
:where(html[data-animations="on"]) .robot-pose[data-turn] {
  animation: pivot 0.18s ease-out;
  --lean: 7deg;
}
:where(html[data-animations="on"]) .idle .robot-pose[data-turn] {
  animation:
    robot-idle 4.5s ease-in-out infinite,
    pivot 0.18s ease-out;
}
:where(html[data-animations="on"]) .robot-pose[data-turn="left"] {
  --lean: -7deg;
}
:where(html[data-animations="on"]) .robot-eyes {
  display: block;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  animation: blink-mask 5.3s linear infinite;
}
:where(html[data-animations="on"]) .robot-eyes path {
  animation: blink-lid 5.3s ease-in-out infinite;
}
:where(html[data-animations="on"]) .board .walking .robot-sprite {
  animation:
    stride var(--move) steps(4, end) infinite,
    footfall var(--move) ease-in-out;
}
:where(html[data-animations="on"]) .board .robot-bump {
  animation: stumble 0.38s ease-out both;
}
:where(html[data-animations="on"]) .board .robot-cheer {
  animation: hooray 0.66s ease-in-out both;
}
@keyframes tip-sway {
  25% {
    rotate: 7deg;
  }
  75% {
    rotate: -6deg;
  }
}
@keyframes blink-mask {
  0%,
  69%,
  74%,
  100% {
    opacity: 0;
  }
  69.3%,
  73.7% {
    opacity: 1;
  }
}
@keyframes blink-lid {
  0%,
  69%,
  74%,
  100% {
    transform: none;
    d: path("M-10 131 C-9 116 9 116 10 131");
  }
  71%,
  72% {
    transform: translateY(1px);
    d: path("M-10 131 C-9 130 9 130 10 131");
  }
}
@keyframes pivot {
  0% {
    rotate: var(--lean);
    scale: 0.84 1;
  }
  65% {
    rotate: calc(-0.26 * var(--lean));
    scale: 1.025 1;
  }
}
@keyframes footfall {
  25%,
  70% {
    translate: 0 -3.5%;
  }
  48%,
  88% {
    translate: 0 1%;
  }
}
@keyframes stumble {
  23% {
    translate: 0 -8%;
    rotate: -8deg;
  }
  49% {
    translate: 3% 0;
    rotate: 4deg;
  }
  68% {
    translate: -2% 0;
    rotate: -2deg;
  }
  84% {
    translate: 1% 0;
  }
}
@keyframes hooray {
  12% {
    translate: 0 2%;
    animation-timing-function: ease-out;
  }
  43% {
    translate: 0 -12%;
    rotate: 5deg;
    animation-timing-function: ease-in;
  }
  74% {
    translate: 0 1%;
    rotate: -2deg;
  }
  87% {
    translate: 0 -2%;
  }
}
</style>
