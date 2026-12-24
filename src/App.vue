<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { assetUrl, preloadImages, shellArt } from "./resources/catalog";
import { enterShell } from "./services/motion";
import { useSession } from "./stores/session";

import UiIcon from "./components/UiIcon.vue";
import GameWorkspace from "./components/GameWorkspace.vue";
import {
  levels,
  levelOrder,
  type PlayableDifficulty,
  type PlayableLevel,
} from "./levels/catalog";
import type { SceneEvent } from "./scenes/machine";
import "./styles/workspace.css";

const session = useSession();
const active = ref<PlayableLevel>("training");
const difficulty = ref<PlayableDifficulty>("basic");
const level = computed(() => levels[active.value][difficulty.value]);
const content = ref<HTMLElement>();
const heading = ref<HTMLHeadingElement>();
const robotReady = ref(false);
const background = assetUrl(shellArt.background);
const robot = assetUrl(shellArt.robot);
let animation: ReturnType<typeof enterShell>;

onMounted(async () => {
  if (content.value) animation = enterShell(content.value);
  const [, result] = await preloadImages([shellArt.background, shellArt.robot]);
  robotReady.value = result?.status === "fulfilled";
});

onBeforeUnmount(() => animation?.kill());

async function navigate(event: SceneEvent) {
  session.send(event);
  await nextTick();
  heading.value?.focus();
}

function enter(id: PlayableLevel) {
  active.value = id;
  difficulty.value = "basic";
  void navigate("enter");
}

function advance() {
  const next = levelOrder[levelOrder.indexOf(active.value) + 1];
  if (next) enter(next);
  else void navigate("levels");
}
</script>

<template>
  <GameWorkspace
    v-if="session.scene === 'workspace'"
    :key="`${active}-${difficulty}`"
    :level="level"
    :gems="session.progress.earnedGems"
    :speed="session.teacher.speed"
    @back="navigate('levels')"
    @advance="advance"
    @completed="session.complete(level.id, level.reward)"
    @difficulty="difficulty = $event"
  />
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
      <img v-if="robotReady" class="robot" :src="robot" alt="挥手的小布" />
    </div>
  </main>
</template>
