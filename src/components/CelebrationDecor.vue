<template>
  <svg class="victory-decor" viewBox="0 0 980 551.25" aria-hidden="true">
    <defs>
      <linearGradient id="leaf-gold" x2=".35" y2="1">
        <stop stop-color="#fffda0" />
        <stop offset=".55" stop-color="#ffdf00" />
        <stop offset="1" stop-color="#ff8b00" />
      </linearGradient>
      <g id="wreath" fill="url(#leaf-gold)" stroke="#ff9a00" stroke-width="1.8">
        <path d="M18 3Q15 47 48 66" fill="none" stroke-width="3" />
        <path
          v-for="(angle, i) in [0, -39, -61, -82]"
          :key="i"
          d="M0 -14 Q-14 -1 0 14 Q14 -1 0 -14"
          :transform="`translate(${[18, 10, 14, 32][i]} ${[14, 34, 52, 66][i]}) rotate(${angle})`"
        />
      </g>
      <path
        id="gold-star"
        d="M0-15 5-6 16-4 8 4 10 14 0 9-10 14-8 4-16-4-5-6Z"
        stroke="#fff5a1"
        stroke-width="2.5"
        stroke-linejoin="round"
        fill="url(#leaf-gold)"
      />
      <path
        id="glint"
        d="M0-11Q1-1 7 0Q1 1 0 11Q-1 1-7 0Q-1-1 0-11"
        fill="#fff"
      />
      <linearGradient id="ray-fade" x2="0" y2="1">
        <stop stop-color="#c7ffff" stop-opacity="0" />
        <stop offset=".7" stop-color="#bfffff" stop-opacity=".5" />
      </linearGradient>
      <path id="burst" d="M0 0l-6-168h12Z" fill="url(#ray-fade)" />
      <path
        id="accent"
        d="M-6-20l10 6M-12 0H0M-6 20l10-6"
        stroke-linecap="round"
        stroke="#ffb300"
        stroke-width="6"
      />
    </defs>
    <g transform="translate(490 114)">
      <use
        v-for="n in 23"
        :key="n"
        href="#burst"
        :transform="`rotate(${n * 7 - 84})`"
      />
    </g>
    <use href="#wreath" transform="translate(262 64)" />
    <use href="#wreath" transform="translate(718 64) scale(-1 1)" />
    <g
      v-for="(point, i) in ['178 111', '766 60']"
      :key="point"
      :transform="`translate(${point})`"
    >
      <g class="sky-burst" :style="{ animationDelay: i ? '1s' : '0.45s' }">
        <path
          v-for="n in 10"
          :key="n"
          :transform="`rotate(${36 * n})`"
          d="M0 -17V-25"
          :stroke="n % 2 ? '#fff3a6' : '#83faff'"
          stroke-width="2.5"
          stroke-linecap="round"
        />
      </g>
    </g>
    <g class="sparkles">
      <use href="#gold-star" transform="translate(337 29) scale(.85)" />
      <use href="#gold-star" transform="translate(738 137) scale(.94)" />
      <use href="#gold-star" transform="translate(246 149) scale(.53)" />
      <use href="#glint" x="388" y="29" />
      <use href="#glint" x="577" y="43" />
      <use href="#glint" x="211" y="201" />
      <use href="#glint" x="915" y="201" />
    </g>
    <g fill="none" stroke-width="7">
      <path
        class="streamer"
        stroke="#ff589f"
        d="M189 163q11-14 26-3M295 45q2 10 11 12"
      />
      <path
        class="streamer"
        stroke="#ffda0c"
        d="M211 107q8-10 15 2t13 4M718 72l12-6"
      />
      <path
        class="streamer"
        stroke="#28eaff"
        d="M747 106l-12 5M762 152q5-14 15-10"
      />
      <path class="streamer" stroke="#ff549a" d="M776 176q14 5 26-10" />
    </g>
    <g stroke="#82ffff" stroke-width="6" stroke-linecap="round">
      <path d="M290 178h35M655 178h35" />
    </g>
    <use href="#accent" transform="translate(177 500)" />
    <use href="#accent" transform="translate(458 500)" />
    <use href="#accent" transform="translate(780 500) scale(-1 1)" />
  </svg>
</template>
<style scoped>
.sparkles {
  filter: drop-shadow(0 0 4px #ffdf18);
}
</style>
