<script setup lang="ts">
import VinylDisc from "../components/vinyl/VinylDisc.vue";
import VinylShelfLinks from "../components/vinyl/VinylShelfLinks.vue";

useHead({
  link: [
    {
      rel: "stylesheet",
      href: "https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@300;400;500&display=swap",
    },
  ],
});

const menuOpen = ref(false);

function closeMenu() {
  menuOpen.value = false;
}
</script>

<template>
  <div class="vinyl-archive">
    <header class="vinyl-archive__header" @keydown.esc="closeMenu">
      <NuxtLink class="vinyl-archive__brand" to="/vinyl-record" @click="closeMenu">
        PERSONAL MUSIC ARCHIVE
      </NuxtLink>
      <VinylDisc class="vinyl-archive__disc" />
      <button
        class="vinyl-archive__toggle"
        type="button"
        :aria-label="menuOpen ? '關閉選單' : '開啟選單'"
        aria-controls="shelf-navigation"
        :aria-expanded="menuOpen"
        @click="menuOpen = !menuOpen"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path :d="menuOpen ? 'M5 5l14 14M5 19L19 5' : 'M3 8h18M3 16h18'" />
        </svg>
      </button>
      <nav id="shelf-navigation" class="vinyl-archive__nav" :class="{ 'vinyl-archive__nav--open': menuOpen }" aria-label="收藏架導覽">
        <VinylShelfLinks @navigate="closeMenu" />
        <NuxtLink class="vinyl-archive__back" to="/vinyl-record" @click="closeMenu">← 回到首頁</NuxtLink>
        <small class="vinyl-archive__year">EST. 2026</small>
      </nav>
    </header>

    <main class="vinyl-archive__main">
      <slot />
    </main>

    <footer class="vinyl-archive__footer">TAIWAN / JAPAN / BEYOND</footer>
  </div>
</template>

<style lang="scss">
@use "../assets/styles/vinyl-shelf";
</style>
