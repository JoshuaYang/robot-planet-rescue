<template>
  <svg class="award-frame" viewBox="0 0 630 480" aria-hidden="true">
    <defs>
      <linearGradient id="award-blue" x2="0" y2="1">
        <stop stop-color="#baffff" />
        <stop offset=".23" stop-color="#27bdff" />
        <stop offset=".66" stop-color="#0479e5" />
        <stop offset="1" stop-color="#0048a4" />
      </linearGradient>
      <linearGradient id="award-gold" x2=".3" y2="1">
        <stop stop-color="#fffca1" />
        <stop offset=".32" stop-color="#ffda00" />
        <stop offset="1" stop-color="#ff9900" />
      </linearGradient>
      <radialGradient id="award-sun">
        <stop stop-color="#fff" />
        <stop offset=".5" stop-color="#ffec68" />
        <stop offset="1" stop-color="#ffdd39" stop-opacity="0" />
      </radialGradient>
      <g id="award-corner" stroke-linejoin="round">
        <path
          d="M3 83V49Q3 8 42 8H119L129 19L121 26H43Q17 26 17 52V82L10 90Z"
          fill="url(#award-blue)"
          stroke="#0064c7"
          stroke-width="2"
        />
        <path
          d="M1 43Q2 5 40 5H63L54 18H39Q17 18 14 42Q8 55 1 43Z"
          fill="url(#award-gold)"
          stroke="#dc7400"
          stroke-width="2"
        />
        <path
          d="M3 43Q3 7 40 7H61L53 16H39Q15 16 12 42Q8 51 3 43Z"
          fill="none"
          stroke="#fffa71"
          stroke-width="2"
        />
      </g>
      <g id="award-trim" stroke-linejoin="round">
        <path
          d="M200 23L214 9H415L430 23H411L401 16H229L219 23Z"
          fill="url(#award-blue)"
          stroke="#0072cc"
          stroke-width="2"
        />
        <path
          d="M240 8L250 1H380L390 8L379 24H251Z"
          fill="url(#award-blue)"
          stroke="#005dc6"
          stroke-width="2"
        />
        <rect
          x="270"
          y="10"
          width="90"
          height="5"
          rx="3"
          fill="white"
          class="award-lamp"
        />
      </g>
      <g
        id="award-leaves"
        fill="url(#award-gold)"
        stroke="#ef9204"
        stroke-width=".8"
      >
        <ellipse
          cx="145"
          cy="57"
          rx="4.5"
          ry="11"
          transform="rotate(-28 145 57)"
        />
        <ellipse
          cx="139"
          cy="71"
          rx="4"
          ry="11"
          transform="rotate(-54 139 71)"
        />
        <ellipse
          cx="149"
          cy="82"
          rx="4"
          ry="11"
          transform="rotate(-66 149 82)"
        />
        <ellipse
          cx="159"
          cy="90"
          rx="4"
          ry="10"
          transform="rotate(-88 159 90)"
        />
      </g>
      <path
        id="award-star"
        d="M0 -14Q2 -2 11 0Q2 2 0 14Q-2 2 -11 0Q-2 -2 0 -14"
        fill="#fff"
        stroke="#ffcc00"
        stroke-width="2"
      />
    </defs>
    <rect
      x="6"
      y="11"
      width="618"
      height="458"
      rx="36"
      fill="none"
      stroke="#005ab7"
      stroke-width="13"
    />
    <rect
      x="6"
      y="11"
      width="618"
      height="458"
      rx="36"
      fill="none"
      stroke="#24b2ff"
      stroke-width="9"
    />
    <rect
      x="10"
      y="15"
      width="610"
      height="450"
      rx="32"
      fill="none"
      stroke="#68ffff"
      stroke-width="3"
      class="award-lamp"
    />
    <use href="#award-corner" />
    <use href="#award-corner" transform="translate(630 0) scale(-1 1)" />
    <use href="#award-corner" transform="translate(0 480) scale(1 -1)" />
    <use href="#award-corner" transform="translate(630 480) scale(-1 -1)" />
    <use href="#award-trim" />
    <use href="#award-trim" transform="translate(0 480) scale(1 -1)" />
    <use href="#award-leaves" />
    <use href="#award-leaves" transform="translate(630 0) scale(-1 1)" />
    <ellipse cx="315" cy="164" rx="158" ry="108" fill="url(#award-sun)" />
    <g class="reward-rays" fill="url(#award-ray)">
      <linearGradient id="award-ray" x2="0" y2="1">
        <stop stop-color="white" stop-opacity="0" />
        <stop offset=".36" stop-color="white" stop-opacity=".9" />
        <stop offset="1" stop-color="#fff9cc" />
      </linearGradient>
      <path
        v-for="n in 18"
        :key="n"
        d="M315 164L303 36L327 36Z"
        :transform="`rotate(${n * 20} 315 164)`"
      />
    </g>
    <use class="reward-star" href="#award-star" x="234" y="146" />
    <use class="reward-star" href="#award-star" x="392" y="134" />
    <use
      class="reward-star"
      href="#award-star"
      transform="translate(91 237) scale(.65)"
    />
    <g class="award-confetti" fill="none" stroke-width="8">
      <path stroke="#ff6097" d="M57 226q9-16 21-8M526 120l7-10" />
      <path stroke="#ffca12" d="M47 180l11 6M553 133l-9 9M576 197l10 3" />
      <path stroke="#31c4ff" d="M565 169q-2-11 13-15" />
      <path stroke="#3ada49" d="M47 137q5 11 15 13" />
    </g>
    <ellipse
      class="cheer-shadow"
      cx="146"
      cy="254"
      rx="43"
      ry="7"
      fill="#60caff"
      opacity=".7"
    />
    <g stroke="#167db3" stroke-width="2">
      <path
        d="M255 214L240 237Q315 270 390 237L375 214Z"
        fill="url(#award-blue)"
      />
      <ellipse cx="315" cy="214" rx="60" ry="11" fill="#67ddff" />
      <ellipse
        cx="315"
        cy="214"
        rx="44"
        ry="7"
        fill="#fffd92"
        stroke="white"
        class="award-lamp"
      />
      <path
        d="M254 218L268 224L259 247L238 239ZM376 218L362 224L371 247L392 239Z"
        fill="#5fcaff"
      />
    </g>
    <path
      d="M292 234H338M251 235L255 228M379 235L375 228M184 469H223M407 469H446"
      stroke="white"
      stroke-width="5"
      stroke-linecap="round"
      class="award-lamp"
    />
    <path
      d="M383 407l9 5m-13 10h8m-3 16 8-5m206-26-9 5m13 10h-8m4 16-8-5"
      stroke="#ffae00"
      stroke-width="5"
      stroke-linecap="round"
    />
  </svg>
</template>
<style scoped>
.award-lamp {
  filter: drop-shadow(0 0 3px cyan);
}
:where(html[data-animations="on"]) .award.playing .cheer-shadow {
  transform-box: fill-box;
  transform-origin: center;
  animation: cheer-shadow 0.69s 0.52s ease-in-out;
}
@keyframes cheer-shadow {
  43% {
    scale: 0.73;
    opacity: 0.38;
  }
  73% {
    scale: 1.04;
  }
}
:where(html[data-animations="on"]) .award .reward-rays {
  transform-origin: 315px 164px;
  animation: reward-turn 80s linear infinite;
}
:where(html[data-animations="on"]) .award .reward-star {
  animation: reward-star 3.6s ease-in-out var(--delay, 0s) infinite;
}
:where(html[data-animations="on"]) .reward-star + .reward-star {
  --delay: -1.2s;
}
:where(html[data-animations="on"]) .reward-star + .reward-star + .reward-star {
  --delay: -2.4s;
}
@keyframes reward-turn {
  to {
    rotate: 1turn;
  }
}
@keyframes reward-star {
  50% {
    opacity: 0.3;
  }
}
</style>
