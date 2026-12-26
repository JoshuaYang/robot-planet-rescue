<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { commands, levelOrder, levels } from "../levels/catalog";
import type { AudioChannel, Program } from "../domain/model";
import { useSession } from "../stores/session";
import UiIcon from "./UiIcon.vue";

const session = useSession();
const emit = defineEmits<{ close: []; load: []; step: []; run: [] }>();
const panel = ref<HTMLDialogElement>();
const answer = ref(false);
const hint = ref(0);
const fullscreenMessage = ref("");
const confirmation = ref<{ text: string; action: () => void }>();
const workspace = computed(() => session.scene === "workspace");
const level = computed(() => levels[session.active][session.difficulty]);
const guidance = {
  training: [
    "6 分钟",
    "认识前进和相对转向",
    "让孩子先当一次真人机器人。问：转弯时，小布会换格吗？",
    "先指出小布现在面朝哪边。",
  ],
  forest: [
    "7 分钟",
    "理解指令顺序会改变路线",
    "请同桌预测拐角怎么走。问：交换两条指令，结果会一样吗？",
    "先找第一个拐角，在地图上数格。",
  ],
  mine: [
    "5 分钟",
    "用重复表达一组动作",
    "请全班拍手三次，再说出重复的动作。问：矿石之前要走几格？",
    "看看哪一小组动作在反复出现。",
  ],
  checkpoint: [
    "5 分钟",
    "根据不同情况选不同动作",
    "红灯、绿灯各预测一次，再比较。问：红灯时可以走到哪里？",
    "对照当前灯色和右侧程序，先检查门开不开。",
  ],
  workshop: [
    "6 分钟",
    "观察、改错并重新验证",
    "先运行错误程序，不急着改。问：哪一步开始走歪了？",
    "让小布走到发生问题之前的一步，再看朝向。",
  ],
} as const;
const currentGuidance = computed(() => guidance[session.active]);
const stage = computed(
  () =>
    ({
      cover: "课程封面",
      story: "开场对白",
      map: "任务地图",
      ready: "关卡验收",
      workspace: level.value.title,
      launch: "飞船基地",
      celebration: "救援庆典",
      ended: "课程结束",
      "reward-preview": "奖励验收",
    })[session.scene],
);
const status = {
  completed: "学生通关",
  assisted: "教师协助",
  skipped: "已跳过",
} as const;
const audioNames: Record<AudioChannel, string> = {
  voice: "对白",
  effects: "音效",
};

function describe(program: Program): string {
  return (
    program
      .map((item) =>
        item.kind === "repeat"
          ? `重复 ${item.count} 次（${describe(item.body)}）`
          : item.kind === "if"
            ? `如果红灯（${describe(item.otherwise)}）；如果绿灯（${describe(item.then)}）`
            : commands[item.kind].label,
      )
      .join(" → ") || "不移动"
  );
}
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
async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    fullscreenMessage.value = document.fullscreenElement
      ? "已进入全屏"
      : "已退出全屏";
  } catch {
    fullscreenMessage.value = "当前浏览器无法切换全屏。";
  }
}
watch(
  [() => session.active, () => session.difficulty, () => session.scene],
  () => {
    answer.value = false;
    hint.value = 0;
  },
);
onMounted(() => panel.value?.showModal());
</script>

<template>
  <dialog
    ref="panel"
    class="teacher-panel"
    aria-labelledby="teacher-title"
    @cancel.prevent="confirmation ? (confirmation = undefined) : emit('close')"
  >
    <header class="teacher-header" :inert="Boolean(confirmation)">
      <h2 id="teacher-title"><UiIcon name="settings" /> 教师控制面板</h2>
      <button type="button" class="course-button" @click="emit('close')">
        关闭
      </button>
    </header>
    <div class="teacher-body" :inert="Boolean(confirmation)">
      <p class="teacher-status">
        当前：{{ stage }} · 宝石 {{ session.progress.earnedGems.length }}/5
      </p>
      <section aria-label="关卡导航">
        <h3>关卡导航</h3>
        <div class="teacher-missions">
          <button
            v-for="(id, i) in levelOrder"
            :key="id"
            type="button"
            @click="choose(id)"
          >
            <UiIcon :name="id" /><strong
              >{{ i + 1 }}. {{ levels[id].basic.title }}</strong
            >
            <small>{{
              session.progress.results[id]
                ? status[session.progress.results[id]!]
                : "未完成"
            }}</small>
          </button>
        </div>
        <div class="teacher-actions">
          <button
            v-for="choice in ['basic', 'advanced'] as const"
            :key="choice"
            type="button"
            :disabled="!workspace"
            :aria-pressed="session.difficulty === choice"
            @click="session.setDifficulty(choice)"
          >
            {{ choice === "basic" ? "基础地图" : "进阶地图" }}
          </button>
          <button
            type="button"
            :disabled="!workspace"
            @click="
              ask(
                '重新开始本关？当前难度的程序将恢复初始内容，已获奖励保留。',
                () => {
                  session.restartMission();
                  emit('close');
                },
              )
            "
          >
            <UiIcon name="reset" />重新开始本关
          </button>
        </div>
      </section>
      <section aria-label="运行和设备">
        <h3>运行和设备</h3>
        <div class="teacher-actions">
          <button
            type="button"
            :aria-pressed="session.held"
            @click="session.held = !session.held"
          >
            <UiIcon :name="session.held ? 'play' : 'pause'" />{{
              session.held ? "恢复课堂交互" : "暂停课堂交互"
            }}
          </button>
          <button type="button" @click="toggleFullscreen">
            <UiIcon name="fullscreen" />切换全屏
          </button>
          <span v-if="fullscreenMessage" role="status">{{
            fullscreenMessage
          }}</span>
        </div>
        <div class="teacher-actions">
          <button
            v-for="(name, channel) in audioNames"
            :key="channel"
            type="button"
            :aria-pressed="session.teacher.audio[channel]"
            @click="session.setAudio(channel, !session.teacher.audio[channel])"
          >
            {{ name }}：{{ session.teacher.audio[channel] ? "开" : "关" }}
          </button>
        </div>
        <small>当前没有已接入的音频，开关设置会保留。</small>
      </section>
      <section v-if="workspace" aria-label="教学辅助">
        <h3>教学辅助 · 建议 {{ currentGuidance[0] }}</h3>
        <p>
          <strong>{{ currentGuidance[1] }}</strong>。{{ currentGuidance[2] }}
        </p>
        <div class="teacher-actions">
          <button type="button" :disabled="hint >= 2" @click="hint++">
            <UiIcon name="hint" />{{ hint === 0 ? "一级提示" : "二级提示" }}
          </button>
          <button
            type="button"
            :aria-expanded="answer"
            @click="answer = !answer"
          >
            <UiIcon name="flag" />{{ answer ? "收起参考答案" : "查看参考答案" }}
          </button>
        </div>
        <p v-if="hint > 0" class="teacher-answer">
          一级：{{ currentGuidance[3] }}
        </p>
        <p v-if="hint > 1" class="teacher-answer">二级：{{ level.hint }}</p>
        <template v-if="answer">
          <p class="teacher-answer">参考解：{{ describe(level.reference) }}</p>
          <small>大屏开启时全班可见。查看答案不会改动学生程序。</small>
          <div class="teacher-actions">
            <button
              type="button"
              @click="
                ask(
                  '载入参考解会覆盖本题的当前程序，并标记为教师演示。继续吗？',
                  () => emit('load'),
                )
              "
            >
              <UiIcon name="next" />载入参考解
            </button>
            <button
              type="button"
              :disabled="!session.draft?.demonstration || session.held"
              @click="emit('step')"
            >
              <UiIcon name="step" />单步演示
            </button>
            <button
              type="button"
              :disabled="!session.draft?.demonstration || session.held"
              @click="emit('run')"
            >
              <UiIcon name="play" />完整演示
            </button>
          </div>
        </template>
      </section>
      <section aria-label="场景和应急">
        <h3>场景直达和应急</h3>
        <div class="teacher-actions">
          <button type="button" @click="jump('cover')">课程封面</button>
          <button type="button" @click="jump('story')">开场对白</button>
          <button type="button" @click="jump('map')">
            <UiIcon name="levels" />返回任务地图
          </button>
          <button type="button" @click="jump('launch')">
            <UiIcon name="launch" />飞船基地
          </button>
          <button
            type="button"
            :disabled="session.flight.phase !== 'success'"
            @click="jump('celebration')"
          >
            救援庆典
          </button>
        </div>
        <div class="teacher-actions">
          <button
            type="button"
            :disabled="!workspace || session.practice"
            @click="
              ask('跳过当前关卡？会记录为已跳过，不发学生宝石或勋章。', () => {
                session.skipForClassroom(session.active);
                jump('map');
              })
            "
          >
            跳过当前关
          </button>
          <button
            type="button"
            :disabled="!workspace || session.practice"
            @click="
              ask('标记为教师协助？这不会计为学生独立完成。', () => {
                session.assistMission(session.active);
                jump('map');
              })
            "
          >
            教师协助完成
          </button>
          <button
            type="button"
            :disabled="session.practice || session.flight.phase === 'success'"
            @click="
              ask(
                '进入结尾并补足能源？未做关卡将标记为跳过，补能不计为学生通关。',
                () => {
                  session.prepareTeacherFinale();
                  emit('close');
                },
              )
            "
          >
            <UiIcon name="launch" />授权补能并进入结尾
          </button>
          <button
            type="button"
            :disabled="session.practice || session.flight.phase === 'success'"
            @click="
              ask(
                '直达庆典并跳过发射演示？未做关卡记为跳过，补能不计学生通关。',
                () => {
                  session.prepareTeacherFinale(true);
                  emit('close');
                },
              )
            "
          >
            <UiIcon name="next" />授权直达庆典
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
