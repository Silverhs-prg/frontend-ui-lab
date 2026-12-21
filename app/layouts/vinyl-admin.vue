<script setup lang="ts">
const route = useRoute();
const { clear } = useUserSession();
const nuxtApp = useNuxtApp();
const loggingOut = ref(false);
async function logout() {
  loggingOut.value = true;
  try {
    await clear();
    nuxtApp.runWithContext(() => clearNuxtData("vinyl-admin-records"));
    await nuxtApp.$router.replace("/vinyl-admin/login");
  } catch {
    window.alert("登出失敗，請稍後重試。");
  } finally {
    loggingOut.value = false;
  }
}
useHead({ link: [{ rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;600&display=swap" }] });
const navigation = [
  { to: "/vinyl-admin", label: "Dashboard" },
  { to: "/vinyl-admin/records", label: "唱片管理" },
  { to: "/vinyl-admin/genres", label: "音樂類型管理" },
];
</script>

<template>
  <div class="vinyl-admin">
    <header class="vinyl-admin__header">
      <strong class="vinyl-admin__brand">VR ADMIN</strong>
      <NuxtLink to="/vinyl-record" class="vinyl-admin__back">返回前台</NuxtLink>
      <button class="vinyl-admin__logout" :disabled="loggingOut" @click="logout">登出</button>
    </header>
    <div class="vinyl-admin__shell">
      <nav class="vinyl-admin__sidebar" aria-label="後台導覽">
        <NuxtLink v-for="item in navigation" :key="item.to" :to="item.to" :aria-current="route.path === item.to ? 'page' : undefined" :class="{ 'is-active': route.path === item.to }">{{ item.label }}</NuxtLink>
      </nav>
      <main class="vinyl-admin__main"><slot /></main>
    </div>
  </div>
</template>

<style lang="scss">
@use "../assets/styles/vinyl-admin";
</style>
