<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { useNarration } from "./composables/useNarration";
import CoverSky from "./components/CoverSky.vue";
import CoverPilot from "./components/CoverPilot.vue";
import { assetUrl, preloadImages, shellArt } from "./resources/catalog";
import {
  attachEffects,
  playEffect,
  setEffects,
  stopEffects,
} from "./services/audio";
import { canEnter } from "./domain/classroom";
import { enterShell } from "./services/motion";
import { useSession } from "./stores/session";

import TeacherPanel from "./components/TeacherPanel.vue";
import TeacherEntry from "./components/TeacherEntry.vue";
import UiIcon from "./components/UiIcon.vue";
import OpeningStory from "./components/OpeningStory.vue";
import MissionMap from "./components/MissionMap.vue";
import ShipLaunch from "./components/ShipLaunch.vue";
import RescueCelebration from "./components/RescueCelebration.vue";
import RewardDialog from "./components/RewardDialog.vue";
import GameWorkspace from "./components/GameWorkspace.vue";
import { levels, levelOrder, type PlayableLevel } from "./levels/catalog";
import type { SceneEvent } from "./scenes/machine";
import "./styles/workspace.css";
import "./styles/course.css";
import "./styles/teacher.css";
import "./styles/forest.css";
import "./styles/stage5.css";
import "./styles/mission-map.css";
import "./styles/course-cover.css";
import "./styles/launch.css";
import "./styles/interaction.css";

const session = useSession();
const reloadLatest = () => window.location.reload();
const formalCover = computed(
  () => session.scene === "cover" && !session.practice,
);
const active = computed(() => session.active);
const difficulty = computed(() => session.difficulty);
const teacherOpen = ref(
  new URLSearchParams(location.search).get("teacher") === "true",
);
const disposeEffects = attachEffects();
const narration = useNarration(teacherOpen);
watch(() => session.teacher.audio.effects, setEffects, {
  immediate: true,
  flush: "sync",
});
watch(
  teacherOpen,
  (open) => {
    if (open) stopEffects();
  },
  { flush: "sync" },
);
const newCompletion = ref<PlayableLevel>();
const newUnlock = ref<PlayableLevel>();
watch(
  () => session.progress,
  (next, before) => {
    if (session.scene === "workspace" && !teacherOpen.value) {
      newCompletion.value = levelOrder.find(
        (id) =>
          next.results[id] === "completed" &&
          before.results[id] !== "completed",
      );
    }
    newUnlock.value =
      session.scene === "workspace" && !teacherOpen.value
        ? levelOrder.find((id) => !canEnter(before, id) && canEnter(next, id))
        : undefined;
  },
  { flush: "sync" },
);
watch(
  () => session.scene,
  (scene) => {
    stopEffects();
    if (scene !== "map") {
      newCompletion.value = undefined;
      newUnlock.value = undefined;
    } else if (newUnlock.value) playEffect("unlock");
  },
  { flush: "sync" },
);
function openTeacher() {
  teacherOpen.value = true;
}
function shortcut(event: KeyboardEvent) {
  if (
    (event.ctrlKey || event.metaKey) &&
    event.shiftKey &&
    event.code === "KeyM"
  ) {
    event.preventDefault();
    teacherOpen.value = !teacherOpen.value;
  }
}
const level = computed(() => levels[active.value][difficulty.value]);
const content = ref<HTMLElement>();
const heading = ref<HTMLHeadingElement>();
const robotReady = ref(false);
const background = assetUrl(shellArt.background);
const robot = assetUrl(shellArt.robot);
let animation: ReturnType<typeof enterShell>;

onMounted(async () => {
  window.addEventListener("keydown", shortcut);
  if (content.value) animation = enterShell(content.value);
  if (session.practice) {
    const [result] = await preloadImages([shellArt.robot, shellArt.background]);
    robotReady.value = result?.status === "fulfilled";
  }
});

onBeforeUnmount(() => {
  disposeEffects?.();
  animation?.kill();
  window.removeEventListener("keydown", shortcut);
});

async function navigate(event: SceneEvent) {
  session.send(event);
  await nextTick();
  heading.value?.focus();
}

function enter(id: PlayableLevel) {
  session.selectMission(id);
}

function advance() {
  if (!session.practice) {
    session.send("levels");
    // Reuse the map's energy check, including teacher-authorized energy.
    if (active.value === "workshop") session.openFlight();
    return;
  }
  const next = levelOrder[levelOrder.indexOf(active.value) + 1];
  if (next) enter(next);
  else void navigate("levels");
}
</script>

<template>
  <svg style="position: absolute" width="0" height="0" aria-hidden="true">
    <defs>
      <filter
        id="bobo-detail"
        primitiveUnits="objectBoundingBox"
        color-interpolation-filters="sRGB"
      >
        <feGaussianBlur
          in="SourceGraphic"
          stdDeviation="0.0026"
          result="soft"
        />
        <feComposite
          in="SourceGraphic"
          in2="soft"
          operator="arithmetic"
          k2="1.7"
          k3="-0.7"
        />
      </filter>
    </defs>
  </svg>
  <div :inert="teacherOpen" :class="{ 'classroom-held': teacherOpen }">
    <GameWorkspace
      v-if="session.scene === 'workspace'"
      :key="`${active}-${difficulty}-${session.attempt}`"
      :level="level"
      :gems="session.progress.earnedGems"
      :classroom-map="!session.practice"
      :speed="1"
      :saved-draft="session.draft"
      :suspended="teacherOpen"
      @back="navigate('levels')"
      @advance="advance"
      @draft="session.saveDraft"
      @interrupt="narration.stop"
      @award="narration.reward"
      @teacher="openTeacher"
      @completed="
        $event
          ? session.assistMission(level.id)
          : session.complete(level.id, level.reward)
      "
      @difficulty="session.setDifficulty"
    />
    <OpeningStory
      v-else-if="session.scene === 'story'"
      v-model="session.story"
      :sound-enabled="session.teacher.audio.effects"
      :suspended="teacherOpen"
      @teacher="openTeacher"
      @back="navigate('back')"
      @done="navigate('finishStory')"
    />
    <MissionMap
      v-else-if="session.scene === 'map'"
      :new-completion="newCompletion"
      :new-unlock="newUnlock"
      :progress="session.progress"
      :flight="session.flight"
      @teacher="openTeacher"
      @open-flight="session.openFlight"
      @back="navigate('back')"
      @enter="enter"
    />
    <ShipLaunch
      v-else-if="session.scene === 'launch'"
      :flight="session.launchFlight"
      :earned="session.progress.earnedGems"
      :suspended="teacherOpen"
      @back="navigate('levels')"
      @teacher="openTeacher"
      @voice="narration.speak"
      @interrupt="narration.stop"
      @install="session.equip"
      @launch="session.launch"
      @flight-event="session.flightEvent"
    />
    <RescueCelebration
      v-else-if="session.scene === 'celebration' || session.scene === 'ended'"
      :progress="session.progress"
      :flight="session.flight"
      @teacher="openTeacher"
      @review="narration.stop"
      @map="navigate('levels')"
      @back="navigate('back')"
    />
    <main v-else-if="session.scene === 'reward-preview'" class="viewport">
      <RewardDialog
        :level="levels.training.basic"
        :gems="session.progress.earnedGems"
        classroom-map
        @back="session.scene = 'map'"
        @advance="session.scene = 'map'"
        @teacher="openTeacher"
        @retry="session.selectMission('training', 'teacher')"
      />
    </main>
    <main v-else-if="formalCover" class="viewport">
      <section class="rescue-cover workkit" aria-labelledby="scene-title">
        <img
          class="cover-sky"
          :src="assetUrl('course-cover/v2/background.webp')"
          alt=""
          fetchpriority="high"
        />
        <CoverSky />
        <div class="rescue-gems" aria-hidden="true">
          <img
            v-for="(id, i) in levelOrder"
            :key="id"
            :src="assetUrl(`gems/v2/${levels[id].basic.reward.gem}.png`)"
            alt=""
            :style="{ animationDelay: -i * 0.65 + 's' }"
          />
        </div>
        <h1 id="scene-title" ref="heading" tabindex="-1">
          <img
            :src="assetUrl('course-cover/v2/logo.webp')"
            alt="机器人星球救援计划"
            fetchpriority="high"
          />
        </h1>
        <p>和小布一起，找回五颗能量宝石。</p>
        <div class="rescue-ship">
          <img
            :src="assetUrl('spaceship/spaceship.png')"
            alt="五槽救援飞船"
            fetchpriority="high"
          />
          <div class="ship-lights" aria-hidden="true">
            <span class="canopy-glint" />
            <i v-for="n in 3" :key="n" class="ship-led" />
          </div>
        </div>
        <CoverPilot :paused="teacherOpen" />
        <button type="button" class="rescue-start" @click="navigate('start')">
          <UiIcon name="launch" />开始救援
        </button>
        <button
          v-if="session.hasSaved"
          type="button"
          class="rescue-resume"
          @click="session.resumeClassroom()"
        >
          <UiIcon name="play" />继续上次救援
        </button>
        <TeacherEntry @open="openTeacher" />
      </section>
    </main>
    <main v-else class="viewport">
      <div class="stage" :style="{ '--stage-art': `url('${background}')` }">
        <section ref="content" class="content" aria-labelledby="scene-title">
          <template v-if="session.scene === 'cover'">
            <h1 id="scene-title" key="cover" ref="heading" tabindex="-1">
              <span>机器人星球</span><span>救援计划</span>
            </h1>
            <p>和小布一起，找回五颗能量宝石。</p>
            <button
              type="button"
              class="ui-button cover-cta"
              @click="navigate('start')"
            >
              <UiIcon name="launch" />开始救援
            </button>
          </template>
          <template v-else>
            <h1 id="scene-title" key="ready" ref="heading" tabindex="-1">
              救援准备
            </h1>
            <p>星际救援队，集合！</p>
            <div class="level-picker">
              <button
                v-for="(id, index) in levelOrder"
                :key="id"
                type="button"
                class="ui-button"
                @click="enter(id)"
              >
                <UiIcon :name="id" />第{{
                  ["一", "二", "三", "四", "五"][index]
                }}关 · {{ levels[id].basic.title }}
              </button>
              <button
                type="button"
                class="ui-button cover-return"
                @click="navigate('back')"
              >
                <UiIcon name="back" />返回封面
              </button>
            </div>
          </template>
        </section>
        <TeacherEntry @open="openTeacher" />
        <img v-if="robotReady" class="robot" :src="robot" alt="挥手的小布" />
      </div>
    </main>
  </div>
  <aside v-if="session.saveIssue" role="alert" class="save-notice">
    <template v-if="session.saveIssue === 'conflict'"
      >另一页面已更新课堂，本页已停止保存。<button @click="reloadLatest">
        放弃本页更改并载入最新进度
      </button></template
    >
    <template v-else
      >进度未保存，请勿刷新。<button @click="session.retrySave">
        重试保存
      </button></template
    >
  </aside>
  <TeacherPanel v-if="teacherOpen" @close="teacherOpen = false" />
</template>

<style scoped>
.save-notice {
  position: fixed;
  z-index: 10000;
  top: 1%;
  left: 50%;
  transform: translateX(-50%);
  background: #fff2cc;
  color: #492400;
  padding: 6px 12px;
  border-radius: 12px;
  font-weight: bold;
  width: max-content;
  max-width: 95vw;
}
.save-notice button {
  background: #07529b;
  color: white;
  padding: 10px;
  border-radius: 8px;
  min-height: 44px;
}
</style>
