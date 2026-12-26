<script setup lang="ts">
import { computed, ref, watch } from "vue";
import placement from "../../public/assets/spaceship/placement.json";
import type { GemId } from "../domain/model";
import { availableEnergy, energyGems, type Flight } from "../domain/flight";
import { assetUrl } from "../resources/catalog";
import FlightShip from "./FlightShip.vue";
import GemProgress from "./GemProgress.vue";
import UiIcon from "./UiIcon.vue";

const props = defineProps<{
  flight: Flight;
  earned: readonly GemId[];
  suspended?: boolean;
}>();
const emit = defineEmits<{
  back: [];
  install: [GemId];
  launch: [];
  flightEvent: ["ignite" | "finish" | "skip"];
}>();
const countdown = ref(3);
const available = computed(() => availableEnergy(props.earned, props.flight));
const energy = computed(() => props.flight.installed.length * 20);
const loading = computed(() => props.flight.phase === "loading");
const sky = assetUrl(placement.alternatePlatform.background);
const names = {
  command: "指令",
  sequence: "顺序",
  loop: "循环",
  condition: "判断",
  debug: "调试",
};
let remainingLift = 1800;
watch(
  [() => props.flight.phase, () => props.suspended],
  ([phase, suspended], previous, cleanup) => {
    if (phase !== previous?.[0]) {
      countdown.value = 3;
      remainingLift = 1800;
    }
    if (suspended) return;
    if (phase === "countdown") {
      const timer = setInterval(() => {
        if (countdown.value > 1) countdown.value--;
        else {
          clearInterval(timer);
          emit("flightEvent", "ignite");
        }
      }, 1000);
      cleanup(() => clearInterval(timer));
    } else if (phase === "liftoff") {
      const start = Date.now();
      const timer = setTimeout(
        () => emit("flightEvent", "finish"),
        remainingLift,
      );
      cleanup(() => {
        clearTimeout(timer);
        remainingLift = Math.max(0, remainingLift - (Date.now() - start));
      });
    }
  },
  { immediate: true },
);
</script>

<template>
  <main class="viewport">
    <div
      class="course-stage launch-stage"
      :style="{ '--course-art': `url('${sky}')` }"
    >
      <header class="map-top">
        <button
          v-if="loading"
          type="button"
          class="course-button"
          @click="emit('back')"
        >
          <UiIcon name="back" />返回任务地图
        </button>
        <h1>救援飞船基地</h1>
        <GemProgress :gems="earned" />
      </header>
      <div class="launch-layout">
        <div class="launch-well">
          <img
            class="launch-platform"
            :src="assetUrl(placement.alternatePlatform.layer)"
            alt="发射台"
          />
          <FlightShip
            :installed="flight.installed"
            :lifting="flight.phase === 'liftoff'"
          />
          <output
            v-if="flight.phase === 'countdown' || flight.phase === 'liftoff'"
            class="launch-countdown"
            aria-live="polite"
          >
            {{ flight.phase === "countdown" ? countdown : "发射！" }}
          </output>
        </div>
        <section class="energy-panel" aria-labelledby="energy-title">
          <h2 id="energy-title">飞船能源控制中心</h2>
          <div class="energy-rows">
            <button
              v-for="gem in energyGems"
              :key="gem"
              type="button"
              class="energy-slot"
              :disabled="
                !loading ||
                !available.includes(gem) ||
                flight.installed.includes(gem)
              "
              @click="emit('install', gem)"
            >
              <img :src="assetUrl(`gems/gems/${gem}.png`)" alt="" />
              <strong>{{ names[gem] }}能源</strong>
              <span>{{
                flight.installed.includes(gem)
                  ? "已装入"
                  : !available.includes(gem)
                    ? "未获得"
                    : "装入宝石"
              }}</span>
              <small
                v-if="flight.assisted.includes(gem) && !earned.includes(gem)"
                >教师补能</small
              >
            </button>
          </div>
          <div class="energy-meter" role="status">飞船能源 {{ energy }}%</div>
          <progress max="100" :value="energy" aria-label="飞船能源"></progress>
          <button
            v-if="loading"
            type="button"
            class="course-button gold"
            :disabled="energy !== 100"
            @click="emit('launch')"
          >
            <UiIcon name="launch" />启动救援飞船
          </button>
          <button
            v-else
            type="button"
            class="course-button"
            @click="emit('flightEvent', 'skip')"
          >
            <UiIcon name="next" />跳过发射动画
          </button>
        </section>
      </div>
      <div class="course-dialogue map-dialogue">
        <img :src="assetUrl('characters/portraits/avatar-happy.png')" alt="" />
        <div>
          <strong>小布</strong>
          <p>
            {{
              loading
                ? energy === 100
                  ? "能源充满啦！准备和全班一起倒数！"
                  : "点右边的宝石，把它们装回飞船吧！"
                : "小小程序员们，和我一起倒数！"
            }}
          </p>
        </div>
      </div>
    </div>
  </main>
</template>
