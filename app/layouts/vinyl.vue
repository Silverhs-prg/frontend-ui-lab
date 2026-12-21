<script setup lang="ts">
const menuOpen = ref(false);

function closeMenu() {
  menuOpen.value = false;
}
</script>

<template>
  <div class="vinyl-site">
    <header class="vinyl-header">
      <NuxtLink to="/vinyl-record" class="vinyl-header__brand" @click="closeMenu">
        PERSONAL MUSIC ARCHIVE
      </NuxtLink>

      <button
        class="vinyl-header__menu-button"
        type="button"
        :aria-label="menuOpen ? '關閉選單' : '開啟選單'"
        aria-controls="vinyl-navigation"
        :aria-expanded="menuOpen"
        @click="menuOpen = !menuOpen"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path d="M3 8h18M3 16h18" />
        </svg>
      </button>

      <nav id="vinyl-navigation" class="vinyl-header__nav" :class="{ 'vinyl-header__nav--open': menuOpen }" aria-label="黑膠展示頁導覽">
        <a href="#vinyl-shelf" @click="closeMenu">收藏架</a>
        <NuxtLink to="/vinyl-admin" @click="closeMenu">後台管理</NuxtLink>
        <NuxtLink to="/" @click="closeMenu">返回作品集</NuxtLink>
      </nav>

      <span class="vinyl-header__year">EST. 2026</span>
    </header>

    <main class="vinyl-main">
      <slot />
    </main>

    <footer class="vinyl-footer">
      <span>TAIWAN / JAPAN / BEYOND</span>
      <span>RECORDS FOR EVERYDAY LISTENING.</span>
    </footer>
  </div>
</template>

<style lang="scss">
@use "../assets/styles/vinyl";
</style>
