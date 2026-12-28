<script setup lang="ts">
import VoiceLights from "./VoiceLights.vue";
import { animationsEnabled } from "../services/animationPreference";
import { playEffect } from "../services/audio";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { gsap } from "gsap";
import placement from "../../public/assets/spaceship/placement.json";
import type { GemId } from "../domain/model";
import { hasAllGems, energyGems, type Flight } from "../domain/flight";
import { assetUrl } from "../resources/catalog";
import FlightShip from "./FlightShip.vue";
import GemProgress from "./workspace/GemProgress.vue";
import RobotDialogue from "./workspace/RobotDialogue.vue";
import TeacherEntry from "./TeacherEntry.vue";
import UiIcon from "./UiIcon.vue";

const props = defineProps<{
  flight: Flight;
  earned: readonly GemId[];
  suspended?: boolean;
}>();
const emit = defineEmits<{
  back: [];
  teacher: [];
  install: [GemId];
  launch: [];
  voice: [name: string, delay?: number];
  interrupt: [];
  flightEvent: ["ignite" | "finish"];
}>();
const complete = computed(() => hasAllGems(props.earned));
const count = computed(() => props.flight.installed.length);
const ready = computed(
  () => complete.value && count.value === energyGems.length,
);
const loading = computed(() => props.flight.phase === "loading");
const charging = ref(false);
const pulseSlot = ref<(typeof placement.slots)[number]>();
const countdown = ref(5);
const stage = ref<HTMLElement>();
const rocket = ref<HTMLElement>();
const names = {
  command: "指令",
  sequence: "顺序",
  loop: "循环",
  condition: "判断",
  debug: "调试",
};
const hint = computed(() => {
  if (!loading.value)
    return props.flight.phase === "countdown"
      ? "一起倒计时！"
      : "救援飞船，出发！";
  if (ready.value) return "能量已充满，准备发射！";
  if (charging.value) return "正在为飞船充能";
  return complete.value ? "点亮五颗宝石，启动飞船！" : "请先集齐五颗宝石";
});
const message = computed(() => {
  if (!loading.value) return "救援飞船，准备出发！";
  if (ready.value) return "能量充满啦！大家准备好一起倒计时了吗？";
  if (charging.value) return "能量正在恢复，飞船就快准备好啦！";
  if (!complete.value) return "还有宝石没找到，我们回任务地图继续救援吧！";
  if (count.value) return "还有宝石没有装入，继续给飞船补充能量吧！";
  return "五颗宝石都找齐啦！快来给飞船补充能量吧！";
});
const pose = computed(() =>
  !loading.value
    ? "story/v2/approval.webp"
    : ready.value
      ? "celebration/v2/cheer.webp"
      : charging.value
        ? "story/v2/think.webp"
        : "course-cover/v2/bobo-wave-hd.webp",
);
const portrait = computed(() =>
  !loading.value
    ? "story/v2/face-confident.webp"
    : ready.value
      ? "characters/bobo-expressions/excited.png"
      : charging.value
        ? "story/v2/face-thinking.webp"
        : "story/v2/face-happy.webp",
);
const gemUrl = (gem: GemId) => assetUrl(`gems/v2/${gem}.png`);
let motion: gsap.core.Timeline | undefined;

function charge() {
  if (
    !loading.value ||
    charging.value ||
    !complete.value ||
    ready.value ||
    props.suspended
  )
    return;
  emit("interrupt");
  charging.value = true;
  const rig = rocket.value!.getBoundingClientRect();
  const timeline = gsap.timeline({
    onComplete: () => {
      charging.value = false;
    },
  });
  motion = timeline;
  // All flight paths use the hull's square coordinate system, including after resizing.
  for (const gem of energyGems) {
    if (props.flight.installed.includes(gem)) continue;
    const slot = placement.slots.find((s) => s.gem === gem)!;
    const source = stage
      .value!.querySelector(`[data-source="${gem}"]`)!
      .getBoundingClientRect();
    const sprite = stage.value!.querySelector(`[data-flight="${gem}"]`)!;
    const x = (100 * (source.left + source.width / 2 - rig.left)) / rig.width;
    const y = (100 * (source.top + source.height / 2 - rig.top)) / rig.height;
    const targetX = (100 * slot.center[0]!) / placement.canvas[0]!;
    const targetY = (100 * slot.center[1]!) / placement.canvas[1]!;
    const size = (100 * slot.displaySize[0]!) / placement.canvas[0]!;
    if (!animationsEnabled.value) timeline.to({}, { duration: 0.16 });
    else
      timeline
        .set(sprite, {
          left: x + "%",
          top: y + "%",
          width: (100 * source.width) / rig.width + "%",
          visibility: "visible",
        })
        .to(sprite, {
          left: targetX + "%",
          width: size + "%",
          duration: 0.55,
          ease: "power1.inOut",
        })
        .to(
          sprite,
          {
            top: Math.min(y, targetY) - 24 + "%",
            duration: 0.24,
            ease: "power1.out",
          },
          "<",
        )
        .to(sprite, { top: targetY + "%", duration: 0.31, ease: "power2.in" })
        .set(sprite, { visibility: "hidden" });
    timeline
      .call(() => {
        emit("install", gem);
        pulseSlot.value = slot;
      })
      .to({}, { duration: 0.12 });
  }
}

watch(
  [complete, ready, charging, loading],
  ([full, filled, busy, idle]) => {
    if (!full || busy || !idle) return;
    if (filled) emit("voice", "base-ready", 300);
    else emit("voice", count.value ? "base-resume" : "base-load");
  },
  { immediate: true },
);
function countBeat(n: number) {
  countdown.value = n;
  playEffect("tick", 1, 0.32);
  emit("voice", "count-" + n);
}
watch(count, (value, previous) => {
  if (value > previous) playEffect("charge", 0.88 + 0.09 * (value - 1));
});
watch(
  () => props.suspended,
  (paused) => motion?.paused(!!paused),
);
watch(
  () => props.flight.phase,
  (phase) => {
    motion?.kill();
    charging.value = false;
    const timeline = gsap.timeline({ paused: props.suspended });
    motion = timeline;
    if (phase === "countdown") {
      countBeat(5);
      for (let n = 4; n >= 1; n--) timeline.call(() => countBeat(n), [], 5 - n);
      timeline.call(() => emit("flightEvent", "ignite"), [], 5);
    } else if (phase === "liftoff") {
      playEffect("liftoff", 1, 0.45);
      emit("voice", "liftoff", 130);
      timeline
        .to(rocket.value!, {
          yPercent: !animationsEnabled.value ? 0 : -155,
          opacity: !animationsEnabled.value ? 0 : 1,
          duration: 2.25,
          ease: "power2.in",
        })
        .to(stage.value!, { opacity: 0, duration: 0.34 }, "-=.3")
        .call(() => emit("flightEvent", "finish"));
    } else {
      gsap.set([rocket.value, stage.value], {
        clearProps: "transform,opacity",
      });
    }
  },
  { flush: "post" },
);
onBeforeUnmount(() => motion?.kill());
</script>
<template>
  <main class="viewport">
    <div
      ref="stage"
      class="launch-stage workkit"
      :class="[flight.phase, { ready, charging, suspended }]"
      :style="{ '--charge': count / 5 }"
    >
      <img
        class="deck"
        :src="assetUrl(placement.alternatePlatform.background)"
        alt=""
      />
      <img
        class="sky"
        :src="assetUrl('course-cover/v2/background.webp')"
        alt=""
      />
      <img
        class="pad"
        :src="assetUrl(placement.alternatePlatform.layer)"
        alt="发射平台"
      />
      <div class="halo"></div>
      <div class="pilot">
        <div class="pilot-body">
          <img :src="assetUrl(pose)" alt="小布" />
          <VoiceLights
            v-if="!charging"
            :pose="!loading ? 'approval' : ready ? 'cheer' : 'wave'"
          />
        </div>
      </div>
      <div ref="rocket" class="rocket">
        <FlightShip
          :installed="flight.installed"
          :lifting="flight.phase === 'liftoff'"
          :igniting="flight.phase === 'countdown' && countdown <= 2"
        >
          <span
            v-if="count"
            :key="count"
            class="charge-lamps"
            aria-hidden="true"
          >
            <i v-for="n in 3" :key="n" class="ship-led" />
          </span>
          <template v-if="!loading">
            <span
              v-for="(point, index) in placement.thrusters"
              :key="index"
              class="nozzle-core"
              aria-hidden="true"
              :style="{
                left: (100 * point[0]!) / placement.canvas[0]! + '%',
                top: (100 * point[1]!) / placement.canvas[1]! + '%',
              }"
            />
          </template>
          <span
            v-if="pulseSlot && loading"
            :key="pulseSlot.gem"
            class="slot-wave"
            aria-hidden="true"
            :style="{
              left: (100 * pulseSlot.center[0]!) / placement.canvas[0]! + '%',
              top: (100 * pulseSlot.center[1]!) / placement.canvas[1]! + '%',
              width:
                (100 * pulseSlot.displaySize[0]!) / placement.canvas[0]! + '%',
            }"
          />
        </FlightShip>
        <img
          v-for="gem in energyGems"
          :key="gem"
          :data-flight="gem"
          :src="gemUrl(gem)"
          alt=""
        />
      </div>
      <header class="planet-header">
        <button
          type="button"
          class="map-return"
          aria-label="返回任务地图"
          :disabled="!loading"
          @click="emit('back')"
        >
          <UiIcon name="levels" />任务地图
        </button>
        <h1 class="scene-title">
          救援飞船基地<img :src="assetUrl('mission-map/v2/base.webp')" alt="" />
        </h1>
        <GemProgress :gems="earned" />
      </header>
      <section class="console" aria-labelledby="energy-title">
        <h2 id="energy-title">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 1h8l-6 8h6L6 23l4-11H4Z" fill="#ffe415" /></svg
          >能源启动
        </h2>
        <div class="rack">
          <div
            v-for="gem in energyGems"
            :key="gem"
            :class="{
              missing: !earned.includes(gem),
              loaded: flight.installed.includes(gem),
            }"
          >
            <img
              :aria-description="earned.includes(gem) ? undefined : '未获得'"
              :data-source="gem"
              :src="gemUrl(gem)"
              :alt="names[gem] + '能量宝石'"
            />
          </div>
        </div>
        <div class="meter" role="status">
          已装入 <b>{{ count }}/5</b>
        </div>
        <div
          class="gauge"
          role="progressbar"
          aria-label="飞船能源"
          :aria-valuenow="count * 20"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div>
            <i
              v-if="pulseSlot && loading"
              :key="pulseSlot.gem"
              class="charge-sweep"
              aria-hidden="true"
            />
          </div>
          <span v-if="count">{{ count * 20 }}%</span>
        </div>
        <div v-if="loading" class="action">
          <button
            v-if="ready"
            class="course-button gold"
            @click="emit('launch')"
          >
            启动飞船
          </button>
          <button
            v-else
            class="course-button gold"
            :class="{ 'needs-gems': !complete }"
            :disabled="charging || !complete"
            @click="charge"
          >
            {{ charging ? "正在装入…" : "装入能量宝石" }}
          </button>
        </div>
        <p>{{ hint }}</p>
      </section>
      <output
        v-if="flight.phase === 'countdown'"
        class="launch-countdown"
        aria-live="assertive"
        ><span :key="countdown">{{ countdown }}</span></output
      >
      <footer class="play-footer">
        <RobotDialogue :portrait="portrait" :message="message" />
      </footer>
      <TeacherEntry @open="emit('teacher')" />
    </div>
  </main>
</template>
