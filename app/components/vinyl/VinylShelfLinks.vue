<script setup lang="ts">
const emit = defineEmits<{ navigate: [] }>();
</script>

<template>
  <NuxtLink class="vinyl-shelf-link vinyl-shelf-link--turntable" to="/vinyl-record/shelf" @click="emit('navigate')">
    黑膠收藏
  </NuxtLink>
  <span class="vinyl-shelf-link vinyl-shelf-link--speakers" aria-disabled="true">聆聽器材</span>
  <span class="vinyl-shelf-link vinyl-shelf-link--genres" aria-disabled="true">音樂類型</span>
</template>

<style lang="scss">
.vinyl-shelf-link {
  display: flex;
  align-items: center;
  gap: 14px;

  &::before {
    content: "";
    flex: none;
    width: min(2em, 36px);
    aspect-ratio: 1;
    background-color: currentColor;
    mask: var(--nav-icon) center / contain no-repeat;
  }

  @each $icon in turntable, speakers, genres {
    &--#{$icon} {
      --nav-icon: url("../../assets/vinyl/icons/vr-nav-#{$icon}.svg");
    }
  }
}
</style>
