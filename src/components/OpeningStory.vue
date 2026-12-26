<script setup lang="ts">
import UiIcon from "./UiIcon.vue";
import { assetUrl } from "../resources/catalog";

defineEmits<{ back: []; done: [] }>();
const slide = defineModel<number>({ default: 0 });
const lines = [
  "大家好！我是小布，来自机器人星球。很高兴认识你们！",
  "不好啦！飞船出了故障，五颗能量宝石散落在不同地方。飞船飞不起来了！",
  "我需要正确的指令才能行动。你们愿意当我的小小程序员吗？",
  "太棒了！我们一起找回五颗能量宝石，帮飞船恢复能量吧！",
];
const portraits = [
  "characters/portraits/cover-wave.png",
  "characters/bobo-actions/surprise.png",
  "characters/bobo-actions/think.png",
  "characters/bobo-actions/celebrate.png",
] as const;
</script>

<template>
  <main class="viewport">
    <div
      class="course-stage story-stage"
      :style="{
        '--course-art': `url('${assetUrl('backgrounds/launch-bg.webp')}')`,
      }"
    >
      <header class="course-top">
        <button type="button" class="course-button" @click="$emit('back')">
          <UiIcon name="back" />返回封面
        </button>
        <button type="button" class="course-button" @click="$emit('done')">
          跳过故事<UiIcon name="next" />
        </button>
      </header>
      <div class="story-art">
        <img :src="assetUrl(portraits[slide] ?? portraits[0])" alt="小布" />
        <img
          :src="assetUrl('spaceship/spaceship.png')"
          alt="能量耗尽的救援飞船"
        />
      </div>
      <section class="course-dialogue" aria-label="小布的故事">
        <div aria-live="polite">
          <strong>小布</strong>
          <p>{{ lines[slide] }}</p>
        </div>
        <div class="story-actions">
          <button
            v-if="slide > 0"
            type="button"
            class="course-button"
            @click="slide--"
          >
            <UiIcon name="back" />上一句
          </button>
          <button
            v-if="slide < lines.length - 1"
            type="button"
            class="course-button gold"
            @click="slide++"
          >
            继续<UiIcon name="next" />
          </button>
          <button
            v-else
            type="button"
            class="course-button gold"
            @click="$emit('done')"
          >
            查看任务<UiIcon name="next" />
          </button>
        </div>
      </section>
      <ol class="story-dots" aria-label="故事进度">
        <li
          v-for="(_, i) in lines"
          :key="i"
          :aria-current="i === slide ? 'step' : undefined"
        >
          {{ i + 1 }}
        </li>
      </ol>
    </div>
  </main>
</template>
