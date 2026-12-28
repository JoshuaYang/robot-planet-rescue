<script setup lang="ts">
import type { LevelId } from "../domain/model";
defineProps<{ island: LevelId; src: string }>();
// Artwork coordinates normalized to 400 wide; match the image's contain fit.
const heights = {
  training: 239,
  forest: 244,
  mine: 243,
  checkpoint: 239,
  workshop: 243,
};
</script>
<template>
  <svg
    class="island-motion"
    :viewBox="'0 0 400 ' + heights[island]"
    aria-hidden="true"
    focusable="false"
  >
    <g v-if="island === 'training'">
      <circle class="pulse" cx="174" cy="8" r="5" fill="#fffbc1" />
      <path
        class="screen"
        d="M277 66h52m-52 2h52"
        stroke="#c5ffff"
        stroke-width="1.4"
      />
    </g>
    <g v-else-if="island === 'forest'" fill="#ffff98">
      <circle
        v-for="(p, i) in [
          [87, 96],
          [135, 64],
          [267, 113],
          [324, 73],
          [147, 121],
        ]"
        :key="i"
        class="firefly"
        :cx="p[0]"
        :cy="p[1]"
        r="2.8"
        :style="{ animationDelay: -i * 1.9 + 's' }"
      />
      <path
        class="leaf"
        d="M0 0Q-2 -8 10 -9Q9 1 0 0"
        fill="#b0ed26"
        stroke="#72b80f"
      />
    </g>
    <g v-else-if="island === 'mine'">
      <rect
        class="lantern"
        x="196"
        y="66"
        width="12"
        height="12"
        rx="3"
        fill="#fffabc"
      />
      <path
        v-for="(p, i) in [
          [87, 73],
          [166, 94],
          [275, 38],
          [356, 109],
        ]"
        :key="i"
        class="crystal"
        :style="{ animationDelay: i * 0.63 + 's' }"
        :transform="'translate(' + p.join(' ') + ')'"
        d="M0 -11L2 -2L9 0L2 2L0 11L-2 2L-9 0L-2 -2Z"
        fill="white"
      />
    </g>
    <g v-else-if="island === 'checkpoint'">
      <circle
        class="signal"
        cx="97"
        cy="40"
        r="10"
        fill="#ffb669"
        color="#ff3812"
      />
      <circle
        class="signal go"
        cx="294"
        cy="39"
        r="10"
        fill="#ceff83"
        color="#45ff53"
      />
      <path
        class="circuit"
        d="M183 87h35v14m-17-14v-16"
        stroke="#fff"
        stroke-width="3"
        fill="none"
        stroke-linecap="round"
      />
    </g>
    <g v-else>
      <!-- Clip the original silver gear, keeping the smaller gold gear in front. -->
      <defs>
        <clipPath id="silver-teeth">
          <path
            d="M232 58V52Q232 51 234 51H241L242 58L247 60L252 56L257 61L253 66L255 70H261V78H255L253 82L257 86L252 92L247 88L242 90V96H233V90L228 88L223 92L218 87L222 82L220 78H215V70H221L223 66L219 62L224 57L229 61Z"
          />
        </clipPath>
        <clipPath id="hidden-tooth">
          <path d="M226 68L218 62L224 56L231 63Z" />
        </clipPath>
        <clipPath id="gear-housing">
          <path
            d="M213 50H262V85L258 84L254 88L250 85L245 89L247 94L242 97H213Z"
          />
        </clipPath>
      </defs>
      <g clip-path="url(#gear-housing)">
        <circle cx="238" cy="74" r="23.8" fill="#444880" />
        <g class="gear">
          <image
            :href="src"
            width="400"
            height="243"
            clip-path="url(#silver-teeth)"
          />
          <!-- Restore the tooth hidden by the gold gear from its opposite. -->
          <image
            :href="src"
            width="400"
            height="243"
            transform="rotate(180 238 74)"
            clip-path="url(#hidden-tooth)"
          />
        </g>
      </g>
      <path
        class="spark"
        d="M196 104l-3 8m9-9 4 7m-16-10-8 4"
        stroke="#fff4ac"
        stroke-width="2.5"
        stroke-linecap="round"
      />
    </g>
  </svg>
</template>
<style scoped>
.island-motion {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  display: none;
}
:where(html[data-animations="on"]) .island-motion {
  display: block;
}
:where(html[data-animations="on"]) .pulse,
:where(html[data-animations="on"]) .lantern,
:where(html[data-animations="on"]) .firefly,
:where(html[data-animations="on"]) .crystal,
:where(html[data-animations="on"]) .signal,
:where(html[data-animations="on"]) .spark {
  filter: drop-shadow(0 0 4px var(--light, #ffbf24));
}
:where(html[data-animations="on"]) .pulse {
  animation: ping 4.7s ease-in-out infinite;
}
:where(html[data-animations="on"]) .screen {
  animation: scan 7s ease-in-out infinite;
}
@keyframes ping {
  0%,
  32%,
  100% {
    opacity: 0.08;
  }
  16% {
    opacity: 1;
  }
}
@keyframes scan {
  0%,
  55% {
    opacity: 0;
  }
  60% {
    opacity: 0.85;
  }
  79%,
  100% {
    opacity: 0;
    translate: 0 26px;
  }
}
:where(html[data-animations="on"]) .firefly {
  --light: #cbff32;
  animation: drift 7.2s ease-in-out infinite;
}
@keyframes drift {
  0%,
  68%,
  100% {
    opacity: 0;
  }
  28% {
    opacity: 1;
    translate: 9px -9px;
  }
  68% {
    translate: -4px -18px;
  }
}
:where(html[data-animations="on"]) .leaf {
  animation: fall 10s ease-in-out infinite;
}
@keyframes fall {
  0%,
  50% {
    opacity: 0;
    transform: translate(104px, 55px);
  }
  58% {
    opacity: 1;
  }
  68% {
    transform: translate(121px, 77px) rotate(65deg);
  }
  86%,
  100% {
    opacity: 0;
    transform: translate(102px, 105px) rotate(-40deg);
  }
}
:where(html[data-animations="on"]) .lantern {
  animation: ping 3.8s -0.7s ease-in-out infinite alternate;
}
:where(html[data-animations="on"]) .crystal {
  opacity: 0;
  animation: glint 8s ease-in-out infinite;
}
@keyframes glint {
  0%,
  14%,
  100% {
    opacity: 0;
  }
  7% {
    opacity: 1;
  }
}
:where(html[data-animations="on"]) .signal {
  --light: currentColor;
  animation: light 6s ease-in-out infinite;
}
:where(html[data-animations="on"]) .go {
  animation-delay: -3s;
}
@keyframes light {
  0%,
  48%,
  100% {
    opacity: 0;
  }
  18%,
  30% {
    opacity: 0.43;
  }
}
:where(html[data-animations="on"]) .circuit {
  stroke-dasharray: 9 90;
  animation: trace 6s ease-in-out infinite;
}
@keyframes trace {
  0%,
  42% {
    stroke-dashoffset: 10;
  }
  72%,
  100% {
    stroke-dashoffset: -66;
  }
}
:where(html[data-animations="on"]) .gear {
  transform-origin: 238px 74px;
  animation: turn 23s linear infinite;
}
@keyframes turn {
  to {
    transform: rotate(360deg);
  }
}
:where(html[data-animations="on"]) .spark {
  animation: flash 8.6s ease-out infinite;
}
@keyframes flash {
  0%,
  63%,
  67%,
  72%,
  100% {
    opacity: 0;
  }
  65%,
  69% {
    opacity: 1;
  }
}
</style>
