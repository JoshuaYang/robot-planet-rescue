<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { availableEnergy, energyGems } from "../domain/flight";
import { levelOrder, levels } from "../levels/catalog";
import { useSession } from "../stores/session";
import { assetUrl } from "../resources/catalog";
import UiIcon from "./UiIcon.vue";

const session = useSession();
const emit = defineEmits<{ close: [] }>();
const panel = ref<HTMLDialogElement>();
const fullscreenMessage = ref("");
const confirmation = ref<{ text: string; action: () => void }>();
const workspace = computed(() => session.scene === "workspace");
const collected = computed(
  () => session.progress.earnedGems.length === energyGems.length,
);
const ready = computed(
  () =>
    availableEnergy(session.progress.earnedGems, session.flight).length ===
    energyGems.length,
);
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

function ask(text: string, action: () => void) {
  confirmation.value = { text, action };
  void nextTick(() =>
    panel.value
      ?.querySelector<HTMLButtonElement>(".teacher-confirm button")
      ?.focus(),
  );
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
function enterFinale(target: "launch" | "celebration") {
  const direct = target === "celebration";
  if (
    session.practice ||
    session.flight.phase === "success" ||
    (!direct && ready.value)
  ) {
    jump(target);
    return;
  }
  const question = direct
    ? ready.value
      ? "是否跳过发射演示，直接进入救援庆典？"
      : "是否跳过剩余任务和飞船发射，直接进入救援庆典？"
    : "能量宝石尚未集齐，是否补足能源并进入飞船基地？";
  ask(question, () => {
    session.prepareTeacherFinale(direct);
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
    @cancel.prevent="confirmation ? (confirmation = undefined) : emit('close')"
  >
    <header class="teacher-header" :inert="Boolean(confirmation)">
      <h2 id="teacher-title"><UiIcon name="gear" />教师控制面板</h2>
      <span v-if="fullscreenMessage" role="status">{{
        fullscreenMessage
      }}</span>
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
          <button type="button" @click="enterFinale('launch')">
            <UiIcon name="launch" />飞船基地
          </button>
          <button
            type="button"
            :disabled="session.practice && session.flight.phase !== 'success'"
            @click="enterFinale('celebration')"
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
              ask('重新开始一堂课？五关进度、程序、能源将清除。', () => {
                session.resetClassroom();
                emit('close');
              })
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
      aria-modal="true"
    >
      <p>{{ confirmation.text }}</p>
      <div class="teacher-actions">
        <button type="button" @click="confirmation = undefined">取消</button
        ><button type="button" class="teacher-danger" @click="approve">
          确认
        </button>
      </div>
    </div>
  </dialog>
</template>
