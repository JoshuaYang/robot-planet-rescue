<script setup lang="ts">
import {
  animationsEnabled,
  toggleAnimations,
} from "../services/animationPreference";
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import {
  checkOffline,
  offlineStatus,
  prepareOffline,
} from "../services/offline";
import { hasAllGems } from "../domain/flight";
import { levelOrder, levels } from "../levels/catalog";
import { useSession } from "../stores/session";
import { assetUrl } from "../resources/catalog";
import UiIcon from "./UiIcon.vue";

const session = useSession();
const emit = defineEmits<{ close: [] }>();
const cacheLabel = {
  unsupported: "离线不可用",
  installing: "准备离线资源中…",
  ready: "离线已就绪",
  failed: "离线未就绪",
  previous: "旧版可离线使用",
};
const panel = ref<HTMLDialogElement>();
const fullscreenMessage = ref("");
type Operation = "进入庆典" | "补齐宝石" | "重置整堂课";
const confirmation = ref<{
  text: string;
  label: Operation;
  action: () => void;
  trigger: HTMLButtonElement;
}>();
const workspace = computed(() => session.scene === "workspace");
const collected = computed(() => hasAllGems(session.progress.earnedGems));
const fullscreen = ref(Boolean(document.fullscreenElement));
function syncFullscreen() {
  fullscreen.value = Boolean(document.fullscreenElement);
  fullscreenMessage.value = "";
}
const status = {
  completed: "已完成",
  assisted: "教师协助",
  skipped: "已跳过",
} as const;

function ask(
  event: MouseEvent,
  label: Operation,
  text: string,
  action: () => void,
) {
  if (!(event.currentTarget instanceof HTMLButtonElement)) return;
  confirmation.value = { text, label, action, trigger: event.currentTarget };
  void nextTick(() =>
    panel.value
      ?.querySelector<HTMLButtonElement>(".teacher-confirm button")
      ?.focus(),
  );
}
async function cancelConfirmation() {
  const trigger = confirmation.value?.trigger;
  confirmation.value = undefined;
  await nextTick();
  if (trigger?.isConnected) trigger.focus({ preventScroll: true });
}
function dismiss() {
  if (confirmation.value) void cancelConfirmation();
  else emit("close");
}
function onBackdropClick(event: MouseEvent) {
  const rect = panel.value!.getBoundingClientRect();
  if (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
    dismiss();
}
function approve() {
  const pending = confirmation.value;
  confirmation.value = undefined;
  pending?.action();
}
function choose(id: (typeof levelOrder)[number]) {
  session.selectMission(id, "teacher");
  emit("close");
}
function jump(target: "cover" | "story" | "map" | "launch" | "celebration") {
  if (session.goTeacher(target)) emit("close");
}
function enterCelebration(event: MouseEvent) {
  if (session.flight.phase === "success") {
    jump("celebration");
    return;
  }
  const question = collected.value
    ? "是否跳过发射演示，直接进入救援庆典？"
    : "是否跳过剩余任务和飞船发射，直接进入救援庆典？";
  ask(event, "进入庆典", question, () => {
    session.prepareTeacherFinale();
    emit("close");
  });
}
async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    syncFullscreen();
  } catch {
    fullscreenMessage.value = "当前浏览器无法切换全屏。";
  }
}
onMounted(() => {
  panel.value?.showModal();
  checkOffline();
  document.addEventListener("fullscreenchange", syncFullscreen);
});
onBeforeUnmount(() =>
  document.removeEventListener("fullscreenchange", syncFullscreen),
);
</script>

<template>
  <dialog
    ref="panel"
    class="teacher-panel"
    aria-labelledby="teacher-title"
    @cancel.prevent="dismiss"
    @click.self="onBackdropClick"
  >
    <header class="teacher-header" :inert="Boolean(confirmation)">
      <h2 id="teacher-title"><UiIcon name="gear" />教师控制面板</h2>
      <span v-if="fullscreenMessage" role="status">{{
        fullscreenMessage
      }}</span>
      <span v-else class="offline-state" role="status">{{
        cacheLabel[offlineStatus]
      }}</span>
      <button
        v-if="offlineStatus === 'failed' || offlineStatus === 'previous'"
        type="button"
        class="retry-cache"
        @click="prepareOffline(true)"
      >
        重试
      </button>
      <button
        type="button"
        aria-label="动画"
        :aria-pressed="animationsEnabled"
        :title="animationsEnabled ? '关闭动画' : '开启动画'"
        @click="toggleAnimations"
      >
        <UiIcon :name="animationsEnabled ? 'motion' : 'motionOff'" />
      </button>
      <button
        type="button"
        aria-label="角色语音"
        :aria-pressed="session.teacher.audio.voice"
        :title="session.teacher.audio.voice ? '关闭角色语音' : '开启角色语音'"
        @click="session.setAudio('voice', !session.teacher.audio.voice)"
      >
        <UiIcon :name="session.teacher.audio.voice ? 'voice' : 'voiceOff'" />
      </button>
      <button
        type="button"
        aria-label="音效"
        :aria-pressed="session.teacher.audio.effects"
        :title="session.teacher.audio.effects ? '关闭音效' : '开启音效'"
        @click="session.setAudio('effects', !session.teacher.audio.effects)"
      >
        <UiIcon :name="session.teacher.audio.effects ? 'speaker' : 'muted'" />
      </button>
      <button
        type="button"
        :aria-label="fullscreen ? '退出全屏' : '切换全屏'"
        @click="toggleFullscreen"
      >
        <UiIcon :name="fullscreen ? 'shrink' : 'fullscreen'" />
      </button>
      <button type="button" aria-label="关闭" @click="emit('close')">
        <UiIcon name="close" />
      </button>
    </header>
    <div class="teacher-body" :inert="Boolean(confirmation)">
      <section aria-label="关卡导航">
        <h3>关卡导航</h3>
        <div class="teacher-missions">
          <button
            v-for="(id, i) in levelOrder"
            :key="id"
            type="button"
            :aria-current="
              workspace && session.active === id ? 'step' : undefined
            "
            @click="choose(id)"
          >
            <img :src="assetUrl(`mission-map/v2/${id}.webp`)" alt="" />
            <strong
              ><b>{{ i + 1 }}</b
              ><span>{{
                id === "training" ? "训练基地" : levels[id].basic.title
              }}</span></strong
            >
            <small :class="session.progress.results[id]">{{
              session.progress.results[id]
                ? status[session.progress.results[id]!]
                : "未完成"
            }}</small>
          </button>
        </div>
      </section>
      <section aria-label="场景直达">
        <h3>场景直达</h3>
        <div class="teacher-actions">
          <button type="button" @click="jump('cover')">
            <UiIcon name="screen" />课程封面
          </button>
          <button type="button" @click="jump('story')">
            <UiIcon name="chat" />开场对白
          </button>
          <button type="button" @click="jump('map')">
            <UiIcon name="levels" />任务地图
          </button>
          <button type="button" @click="jump('launch')">
            <UiIcon name="launch" />飞船基地
          </button>
          <button
            type="button"
            :disabled="session.practice && session.flight.phase !== 'success'"
            @click="enterCelebration($event)"
          >
            <UiIcon name="party" />救援庆典
          </button>
        </div>
      </section>
      <section aria-label="应急操作">
        <h3>应急操作</h3>
        <div class="teacher-actions teacher-emergency">
          <button
            type="button"
            :disabled="session.practice || collected"
            @click="
              ask(
                $event,
                '补齐宝石',
                '是否将五关全部标为已完成，并补齐五颗宝石和五枚勋章？',
                session.fillEnergy,
              )
            "
          >
            <UiIcon name="gem" />{{ collected ? "宝石已齐" : "补齐宝石" }}
          </button>
          <button
            type="button"
            class="teacher-danger"
            @click="
              ask(
                $event,
                '重置整堂课',
                '重新开始一堂课？五关进度、程序、能源将清除。',
                () => {
                  session.resetClassroom();
                  emit('close');
                },
              )
            "
          >
            <UiIcon name="reset" />重置整堂课
          </button>
        </div>
      </section>
    </div>
    <div
      v-if="confirmation"
      class="teacher-confirm"
      role="alertdialog"
      aria-label="确认教师操作"
      aria-describedby="teacher-question"
      aria-modal="true"
      @keydown.esc.stop.prevent="cancelConfirmation"
    >
      <p id="teacher-question">{{ confirmation.text }}</p>
      <div class="teacher-actions">
        <button type="button" @click="cancelConfirmation">取消</button
        ><button
          type="button"
          :class="{ 'teacher-danger': confirmation.label === '重置整堂课' }"
          @click="approve"
        >
          {{ confirmation.label }}
        </button>
      </div>
    </div>
  </dialog>
</template>
