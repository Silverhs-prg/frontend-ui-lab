<script setup lang="ts">
import VinylShelfLinks from "../components/vinyl/VinylShelfLinks.vue";

const menuOpen = ref(false);
const shelfOpen = ref(false);
const shelfMenu = ref<HTMLElement | null>(null);
const shelfButton = ref<HTMLButtonElement | null>(null);
const menuButton = ref<HTMLButtonElement | null>(null);

function closeMenu() {
  menuOpen.value = false;
  shelfOpen.value = false;
}

function escapeMenu() {
  if (shelfOpen.value) {
    shelfOpen.value = false;
    shelfButton.value?.focus();
  } else if (menuOpen.value) {
    closeMenu();
    menuButton.value?.focus();
  }
}

function closeOutsideShelf(event: Event) {
  if (event.target instanceof Node && !shelfMenu.value?.contains(event.target)) {
    shelfOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener("pointerdown", closeOutsideShelf);
  document.addEventListener("focusin", closeOutsideShelf);
});
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", closeOutsideShelf);
  document.removeEventListener("focusin", closeOutsideShelf);
});
</script>

<template>
  <div class="vinyl-site">
    <header class="vinyl-header" @keydown.esc="escapeMenu">
      <NuxtLink to="/vinyl-record" class="vinyl-header__brand" @click="closeMenu">
        PERSONAL MUSIC ARCHIVE
      </NuxtLink>

      <button
        ref="menuButton"
        class="vinyl-header__menu-button"
        type="button"
        :aria-label="menuOpen ? '關閉選單' : '開啟選單'"
        aria-controls="vinyl-navigation"
        :aria-expanded="menuOpen"
        @click="menuOpen ? closeMenu() : (menuOpen = true)"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path d="M3 8h18M3 16h18" />
        </svg>
      </button>

      <nav id="vinyl-navigation" class="vinyl-header__nav" :class="{ 'vinyl-header__nav--open': menuOpen }" aria-label="黑膠展示頁導覽">
        <div ref="shelfMenu" class="vinyl-header__shelf">
          <button
            ref="shelfButton"
            type="button"
            class="vinyl-header__item vinyl-header__item--archive vinyl-header__shelf-button"
            aria-controls="vinyl-shelf-links"
            :aria-expanded="shelfOpen"
            @click="shelfOpen = !shelfOpen"
          >
            收藏架
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="m3 6 5 5 5-5" />
            </svg>
          </button>
          <div v-show="shelfOpen" id="vinyl-shelf-links" class="vinyl-header__dropdown">
            <VinylShelfLinks @navigate="closeMenu" />
          </div>
        </div>
        <NuxtLink class="vinyl-header__item vinyl-header__item--admin" to="/vinyl-admin" @click="closeMenu">後台管理</NuxtLink>
        <NuxtLink class="vinyl-header__item vinyl-header__item--portfolio" to="/" @click="closeMenu">返回作品集</NuxtLink>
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
